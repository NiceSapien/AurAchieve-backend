const express = require('express');
const crypto = require('crypto');
const { Client, Account, Databases, Query } = require('node-appwrite');
const authMiddleware = require('../middleware/authMiddleware');
require('dotenv').config();
const {
    isB2Configured,
    sanitizeFileId,
    guessContentType,
    avatarKey,
    userMemoryKey,
    legacyMemoryKey,
    getPresignedUploadUrl,
    getSignedReadUrl,
    objectExists,
    resolveMemoryObjectKey,
    deleteObject,
} = require('../services/storageService');

const router = express.Router();

const client = new Client()
    .setEndpoint(process.env.APPWRITE_ENDPOINT)
    .setProject(process.env.APPWRITE_PROJECT_ID)
    .setKey(process.env.APPWRITE_API_KEY);

const database = new Databases(client);

const APPWRITE_DATABASE_ID = process.env.APPWRITE_DATABASE_ID;
const MEMORYLANES_DATABASE_ID = process.env.MEMORYLANES_DATABASE_ID || process.env.APPWRITE_DATABASE_ID;
const PROFILES_COLLECTION_ID = process.env.PROFILES_COLLECTION_ID;
const AURAPAGE_COLLECTION_ID = process.env.AURAPAGE_COLLECTION_ID;
const MEMORYLANES_ENCRYPTION_KEY = process.env.MEMORYLANES_ENCRYPTION_KEY;

const NON_MEMORY_COLLECTION_IDS = new Set([
    '682b517c00313d768786',
    '682b53260033d510fa91',
    '687249da001d9941d1c7',
    '68a1c7e0000154c39c82',
    'aurapage',
    'badhabits',
    'lane_keys',
    'lane_members',
    'lanes',
    'wrapped_2026',
]);

const ensureB2Ready = (res) => {
    if (!isB2Configured()) {
        res.status(500).json({ error: 'Backblaze B2 storage is not configured.' });
        return false;
    }
    return true;
};

const decryptServerFileId = (packed) => {
    if (!packed || !MEMORYLANES_ENCRYPTION_KEY) return packed;
    const text = String(packed);
    const parts = text.split('.');
    if (parts.length !== 3) return text;
    try {
        const [ivB64, tagB64, ctB64] = parts;
        const key = crypto.createHash('sha256').update(String(MEMORYLANES_ENCRYPTION_KEY)).digest();
        const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(ivB64, 'base64'));
        decipher.setAuthTag(Buffer.from(tagB64, 'base64'));
        return Buffer.concat([decipher.update(Buffer.from(ctB64, 'base64')), decipher.final()]).toString('utf8');
    } catch (_) {
        return text;
    }
};

const tryGetAuthenticatedUser = async (req) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
    const token = authHeader.split(' ')[1];
    if (!token) return null;
    try {
        const userClient = new Client()
            .setEndpoint(process.env.APPWRITE_ENDPOINT)
            .setProject(process.env.APPWRITE_PROJECT_ID)
            .setJWT(token);
        const account = new Account(userClient);
        return await account.get();
    } catch (_) {
        return null;
    }
};

const getUserUsername = async (userId) => {
    if (!APPWRITE_DATABASE_ID) return null;
    for (const colId of [PROFILES_COLLECTION_ID, AURAPAGE_COLLECTION_ID]) {
        if (!colId) continue;
        try {
            const doc = await database.getDocument(APPWRITE_DATABASE_ID, colId, userId);
            if (doc && typeof doc.username === 'string' && doc.username.trim()) {
                return doc.username.trim();
            }
        } catch (_) {}
    }
    return null;
};

const userOwnsMemoryFile = async (userId, fileId) => {
    if (!MEMORYLANES_DATABASE_ID) return false;
    let offset = 0;
    const limit = 100;
    while (true) {
        let res;
        try {
            res = await database.listDocuments(MEMORYLANES_DATABASE_ID, userId, [
                Query.limit(limit),
                Query.offset(offset),
            ]);
        } catch (_) {
            return false;
        }
        const docs = res.documents || [];
        for (const doc of docs) {
            const files = Array.isArray(doc.files) ? doc.files : [];
            if (files.some((f) => f === fileId || decryptServerFileId(f) === fileId)) {
                return true;
            }
        }
        if (docs.length < limit) break;
        offset += limit;
    }
    return false;
};

const findPublicMemoryOwner = async (fileId) => {
    if (!MEMORYLANES_DATABASE_ID) return null;
    let colOffset = 0;
    const limit = 100;
    while (true) {
        const colRes = await database.listCollections(MEMORYLANES_DATABASE_ID, [
            Query.limit(limit),
            Query.offset(colOffset),
        ]);
        const collections = (colRes.collections || []).filter(
            (col) => !NON_MEMORY_COLLECTION_IDS.has(col.$id)
        );
        for (const col of collections) {
            let docOffset = 0;
            while (true) {
                let docRes;
                try {
                    docRes = await database.listDocuments(MEMORYLANES_DATABASE_ID, col.$id, [
                        Query.equal('public', true),
                        Query.limit(limit),
                        Query.offset(docOffset),
                    ]);
                } catch (_) {
                    break;
                }
                const docs = docRes.documents || [];
                for (const doc of docs) {
                    const files = Array.isArray(doc.files) ? doc.files : [];
                    if (files.some((f) => f === fileId || decryptServerFileId(f) === fileId)) {
                        return col.$id;
                    }
                }
                if (docs.length < limit) break;
                docOffset += limit;
            }
        }
        if ((colRes.collections || []).length < limit) break;
        colOffset += limit;
    }
    return null;
};

// POST /api/storage/upload-url
// Returns a short-lived presigned PUT URL so clients upload directly to Backblaze B2
// without hitting Vercel's 4.5 MB request body limit.
router.post('/upload-url', authMiddleware, async (req, res) => {
    if (!ensureB2Ready(res)) return;

    const userId = req.user?.$id;
    const kind = String(req.body?.kind || 'memory').trim();
    const fileId = sanitizeFileId(req.body?.fileId);
    if (!userId) return res.status(401).json({ error: 'User not authenticated' });
    if (!fileId) return res.status(400).json({ error: 'Invalid fileId' });
    if (kind !== 'memory' && kind !== 'avatar') {
        return res.status(400).json({ error: 'kind must be "memory" or "avatar"' });
    }

    try {
        let key;
        if (kind === 'avatar') {
            const ownUsername = await getUserUsername(userId);
            if (!ownUsername || ownUsername.toLowerCase() !== fileId.toLowerCase()) {
                return res.status(403).json({ error: 'Cannot upload avatar for another user.' });
            }
            key = avatarKey(ownUsername);
        } else {
            key = userMemoryKey(userId, fileId);
        }

        const contentType = guessContentType(
            kind === 'avatar' ? `${fileId}.avif` : fileId,
            req.body?.contentType
        );
        const expiresIn = 900;
        const uploadUrl = await getPresignedUploadUrl(key, { contentType, expiresIn });

        return res.status(200).json({
            uploadUrl,
            key,
            fileId: kind === 'avatar' ? key.slice('avatars/'.length) : fileId,
            contentType,
            expiresIn,
        });
    } catch (error) {
        console.error('Create upload URL error:', error);
        return res.status(500).json({ error: error.message || 'Failed to create upload URL' });
    }
});

// GET /api/storage/file-url?kind=memory|avatar&fileId=...
// Returns a signed download URL (Cloudflare Worker HMAC URL if configured, else B2 S3 presigned URL).
router.get('/file-url', async (req, res) => {
    if (!ensureB2Ready(res)) return;

    const kind = String(req.query?.kind || 'memory').trim();
    const fileId = sanitizeFileId(req.query?.fileId);
    if (!fileId) return res.status(400).json({ error: 'Invalid fileId' });
    if (kind !== 'memory' && kind !== 'avatar') {
        return res.status(400).json({ error: 'kind must be "memory" or "avatar"' });
    }

    try {
        if (kind === 'avatar') {
            const key = avatarKey(fileId);
            if (!(await objectExists(key))) {
                return res.status(404).json({ error: 'Avatar not found' });
            }
            const expiresIn = 3600;
            const url = await getSignedReadUrl(key, {
                expiresIn,
                contentType: 'image/avif',
            });
            return res.status(200).json({ url, key, expiresIn });
        }

        const user = await tryGetAuthenticatedUser(req);
        let resolvedKey = null;

        if (user && user.$id) {
            const scoped = userMemoryKey(user.$id, fileId);
            if (await objectExists(scoped)) {
                resolvedKey = scoped;
            } else if (await userOwnsMemoryFile(user.$id, fileId)) {
                const legacy = legacyMemoryKey(fileId);
                if (await objectExists(legacy)) {
                    resolvedKey = legacy;
                }
            }
        }

        // Fall back to public memory lookup (allows shared/public memory links).
        if (!resolvedKey) {
            const publicOwner = await findPublicMemoryOwner(fileId);
            if (publicOwner) {
                resolvedKey = await resolveMemoryObjectKey(publicOwner, fileId);
            }
        }

        if (!resolvedKey) {
            return res.status(user ? 404 : 403).json({
                error: user ? 'File not found' : 'Unauthorized or file not public',
            });
        }

        const expiresIn = 3600;
        const url = await getSignedReadUrl(resolvedKey, {
            expiresIn,
            contentType: guessContentType(fileId),
        });
        return res.status(200).json({ url, key: resolvedKey, expiresIn });
    } catch (error) {
        console.error('Create read URL error:', error);
        return res.status(500).json({ error: error.message || 'Failed to create read URL' });
    }
});

// GET /api/storage/avatar/:username
// Redirects directly to a signed avatar URL so Image widgets and browsers need no auth headers.
router.get('/avatar/:username', async (req, res) => {
    if (!ensureB2Ready(res)) return;

    const username = sanitizeFileId(req.params?.username);
    if (!username) return res.status(400).json({ error: 'Invalid username' });

    try {
        const key = avatarKey(username);
        if (!(await objectExists(key))) {
            return res.status(404).json({ error: 'Avatar not found' });
        }
        const url = await getSignedReadUrl(key, {
            expiresIn: 3600,
            contentType: 'image/avif',
        });
        res.setHeader('Cache-Control', 'public, max-age=300');
        return res.redirect(302, url);
    } catch (error) {
        console.error('Avatar redirect error:', error);
        return res.status(500).json({ error: 'Failed to load avatar' });
    }
});

// DELETE /api/storage/file
router.delete('/file', authMiddleware, async (req, res) => {
    if (!ensureB2Ready(res)) return;

    const userId = req.user?.$id;
    const kind = String(req.body?.kind || req.query?.kind || 'memory').trim();
    const fileId = sanitizeFileId(req.body?.fileId || req.query?.fileId);
    if (!userId) return res.status(401).json({ error: 'User not authenticated' });
    if (!fileId) return res.status(400).json({ error: 'Invalid fileId' });
    if (kind !== 'memory' && kind !== 'avatar') {
        return res.status(400).json({ error: 'kind must be "memory" or "avatar"' });
    }

    try {
        if (kind === 'avatar') {
            const ownUsername = await getUserUsername(userId);
            if (!ownUsername || ownUsername.toLowerCase() !== fileId.toLowerCase()) {
                return res.status(403).json({ error: 'Cannot delete another user\'s avatar.' });
            }
            await deleteObject(avatarKey(ownUsername));
            return res.status(200).json({ message: 'Avatar deleted' });
        }

        const scoped = userMemoryKey(userId, fileId);
        if (await objectExists(scoped)) {
            await deleteObject(scoped);
            return res.status(200).json({ message: 'File deleted', key: scoped });
        }

        if (await userOwnsMemoryFile(userId, fileId)) {
            const legacy = legacyMemoryKey(fileId);
            if (await objectExists(legacy)) {
                await deleteObject(legacy);
                return res.status(200).json({ message: 'File deleted', key: legacy });
            }
        }

        return res.status(404).json({ error: 'File not found' });
    } catch (error) {
        console.error('Delete file error:', error);
        return res.status(500).json({ error: error.message || 'Failed to delete file' });
    }
});

module.exports = router;
