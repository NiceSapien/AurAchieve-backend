/**
 * One-time migration script: Appwrite Storage -> Backblaze B2 (`aurachieve`).
 *
 * Usage:
 *   node scripts/migrate-appwrite-to-b2.js --dry-run
 *   node scripts/migrate-appwrite-to-b2.js
 *
 * Required environment variables:
 *   APPWRITE_ENDPOINT             (default: https://sgp.cloud.appwrite.io/v1)
 *   APPWRITE_PROJECT_ID           (default: 6b1f90e2001ab6647686)
 *   APPWRITE_API_KEY              (Appwrite server API key with files.read + databases.read)
 *   MEMORYLANES_STORAGE_BUCKET_ID (or APPWRITE_BUCKET_ID, default: 69538a24001337545e6b)
 *   B2_ENDPOINT                   (default: https://s3.us-east-005.backblazeb2.com)
 *   B2_REGION                     (default: us-east-005)
 *   B2_BUCKET                     (default: aurachieve)
 *   B2_KEY_ID                     (Backblaze Application Key ID)
 *   B2_APPLICATION_KEY            (Backblaze Application Key)
 *
 * Optional:
 *   MEMORYLANES_DATABASE_ID       (or APPWRITE_DATABASE_ID) for mapping files to user IDs
 *   MEMORYLANES_ENCRYPTION_KEY    for decrypting server-encrypted file IDs in memory docs
 */

const crypto = require('crypto');
const { Client, Databases, Query } = require('node-appwrite');
require('dotenv').config();

const {
    B2_BUCKET,
    B2_ENDPOINT,
    isB2Configured,
    guessContentType,
    avatarKey,
    userMemoryKey,
    legacyMemoryKey,
    headObject,
    putObject,
} = require('../services/storageService');

const DRY_RUN = process.argv.includes('--dry-run');
const NO_KEY = process.argv.includes('--no-key');

const APPWRITE_ENDPOINT = (process.env.APPWRITE_ENDPOINT || 'https://sgp.cloud.appwrite.io/v1').replace(/\/$/, '');
const APPWRITE_PROJECT_ID = process.env.APPWRITE_PROJECT_ID || '6b1f90e2001ab6647686';
const APPWRITE_API_KEY = NO_KEY ? '' : (process.env.APPWRITE_API_KEY || '');
const BUCKET_ID = process.env.MEMORYLANES_STORAGE_BUCKET_ID || process.env.APPWRITE_BUCKET_ID || '69538a24001337545e6b';
const MEMORYLANES_DATABASE_ID = process.env.MEMORYLANES_DATABASE_ID || process.env.APPWRITE_DATABASE_ID;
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

if (!DRY_RUN && !isB2Configured()) {
    console.error('Missing B2_KEY_ID / B2_APPLICATION_KEY (or pass --dry-run to preview).');
    process.exit(1);
}

let useApiKey = Boolean(APPWRITE_API_KEY);
const getAuthHeaders = () => ({
    'X-Appwrite-Project': APPWRITE_PROJECT_ID,
    ...(useApiKey ? { 'X-Appwrite-Key': APPWRITE_API_KEY } : {}),
});

function decryptServerFileId(packed) {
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
}

async function buildFileOwnerMap() {
    const map = new Map();
    if (!MEMORYLANES_DATABASE_ID || !useApiKey) return map;

    const appwriteClient = new Client()
        .setEndpoint(APPWRITE_ENDPOINT)
        .setProject(APPWRITE_PROJECT_ID)
        .setKey(APPWRITE_API_KEY);
    const db = new Databases(appwriteClient);

    let colOffset = 0;
    const limit = 100;
    while (true) {
        let colRes;
        try {
            colRes = await db.listCollections(MEMORYLANES_DATABASE_ID, [
                Query.limit(limit),
                Query.offset(colOffset),
            ]);
        } catch (err) {
            console.warn(`Warning: could not list collections (${err.message}). Falling back to file permissions.`);
            return map;
        }
        const cols = (colRes.collections || []).filter((c) => !NON_MEMORY_COLLECTION_IDS.has(c.$id));
        for (const col of cols) {
            let docOffset = 0;
            while (true) {
                let docRes;
                try {
                    docRes = await db.listDocuments(MEMORYLANES_DATABASE_ID, col.$id, [
                        Query.limit(limit),
                        Query.offset(docOffset),
                    ]);
                } catch (_) {
                    break;
                }
                const docs = docRes.documents || [];
                for (const doc of docs) {
                    const files = Array.isArray(doc.files) ? doc.files : [];
                    for (const raw of files) {
                        if (raw) map.set(String(raw), col.$id);
                        const dec = decryptServerFileId(raw);
                        if (dec) map.set(String(dec), col.$id);
                    }
                }
                if (docs.length < limit) break;
                docOffset += limit;
            }
        }
        if ((colRes.collections || []).length < limit) break;
        colOffset += limit;
    }
    return map;
}

function ownerFromPermissions(permissions) {
    if (!Array.isArray(permissions)) return null;
    for (const perm of permissions) {
        const match = String(perm).match(/user:([^"')]+)/);
        if (match && match[1]) return match[1];
    }
    return null;
}

function isMemoryFile(file, ownerMap) {
    if (ownerMap.has(file.$id)) return true;
    return /^(image|video|audio)_/i.test(file.$id) || /^(image|video|audio)_/i.test(file.name || '');
}

async function listAllAppwriteFiles() {
    const all = [];
    let offset = 0;
    const limit = 100;

    while (true) {
        const url = new URL(`${APPWRITE_ENDPOINT}/storage/buckets/${BUCKET_ID}/files`);
        url.searchParams.append('queries[]', JSON.stringify({ method: 'limit', values: [limit] }));
        url.searchParams.append('queries[]', JSON.stringify({ method: 'offset', values: [offset] }));

        let res = await fetch(url, { headers: getAuthHeaders() });
        if (res.status === 401 && useApiKey) {
            console.warn('Warning: X-Appwrite-Key was rejected (401); retrying without API key.');
            useApiKey = false;
            res = await fetch(url, { headers: getAuthHeaders() });
        }
        if (!res.ok) {
            const body = await res.text();
            throw new Error(`Failed to list Appwrite files (${res.status}): ${body}`);
        }
        const data = await res.json();
        const files = data.files || [];
        all.push(...files);
        if (files.length < limit) break;
        offset += limit;
    }
    return all;
}

async function downloadAppwriteFile(fileId) {
    const url = `${APPWRITE_ENDPOINT}/storage/buckets/${BUCKET_ID}/files/${encodeURIComponent(fileId)}/download`;
    let res = await fetch(url, { headers: getAuthHeaders() });
    if (res.status === 401 && useApiKey) {
        useApiKey = false;
        res = await fetch(url, { headers: getAuthHeaders() });
    }
    if (!res.ok) {
        throw new Error(`HTTP ${res.status} downloading ${fileId}`);
    }
    const arrayBuffer = await res.arrayBuffer();
    return {
        buffer: Buffer.from(arrayBuffer),
        contentType: res.headers.get('content-type') || '',
    };
}

async function main() {
    console.log(`=== Appwrite -> Backblaze B2 Migration ${DRY_RUN ? '(DRY RUN)' : ''} ===`);
    console.log(`Source: ${APPWRITE_ENDPOINT} / project ${APPWRITE_PROJECT_ID} / bucket ${BUCKET_ID}`);
    console.log(`Target: ${B2_ENDPOINT} / bucket ${B2_BUCKET}`);

    const ownerMap = await buildFileOwnerMap();
    console.log(`Mapped ${ownerMap.size} referenced memory file IDs from database.`);

    const files = await listAllAppwriteFiles();
    console.log(`Found ${files.length} file(s) in Appwrite bucket.`);

    let migrated = 0;
    let skipped = 0;
    let failed = 0;
    let totalBytes = 0;

    for (const file of files) {
        const fileId = file.$id;
        const sizeBytes = file.sizeOriginal ?? 0;
        totalBytes += sizeBytes;
        const isMemory = isMemoryFile(file, ownerMap);
        const ownerId = ownerMap.get(fileId) || ownerFromPermissions(file.$permissions);

        const targetKey = isMemory
            ? (ownerId ? userMemoryKey(ownerId, fileId) : legacyMemoryKey(fileId))
            : avatarKey(fileId);

        const contentType = guessContentType(
            file.name || (isMemory ? fileId : `${fileId}.avif`),
            file.mimeType
        );

        try {
            if (DRY_RUN) {
                console.log(`[DRY RUN] ${fileId} (${sizeBytes} B, ${contentType}) -> ${targetKey}`);
                migrated++;
                continue;
            }

            const existing = await headObject(targetKey);
            if (existing && (sizeBytes === 0 || existing.ContentLength === sizeBytes)) {
                console.log(`[SKIP] ${fileId} already at ${targetKey} (${existing.ContentLength} B)`);
                skipped++;
                continue;
            }

            const { buffer, contentType: downloadedType } = await downloadAppwriteFile(fileId);
            const finalType = contentType !== 'application/octet-stream'
                ? contentType
                : (downloadedType || 'application/octet-stream');

            await putObject(targetKey, buffer, finalType);
            console.log(`[OK] ${fileId} (${buffer.length} B, ${finalType}) -> ${targetKey}`);
            migrated++;
        } catch (err) {
            console.error(`[FAIL] ${fileId} -> ${targetKey}: ${err.message}`);
            failed++;
        }
    }

    console.log('\n=== Summary ===');
    console.log(`Total:      ${files.length} (${(totalBytes / (1024 * 1024)).toFixed(2)} MB)`);
    console.log(`Migrated:   ${migrated}${DRY_RUN ? ' (simulated)' : ''}`);
    console.log(`Skipped:    ${skipped}`);
    console.log(`Failed:     ${failed}`);

    if (failed > 0) process.exit(1);
}

main().catch((err) => {
    console.error('Migration failed:', err);
    process.exit(1);
});
