/**
 * Orphan file cleanup script for Backblaze B2 (`aurachieve`).
 * Deletes objects under `memories/` older than ORPHAN_GRACE_HOURS (default 24h)
 * that are no longer referenced by any memory document in Appwrite Database.
 * Avatars under `avatars/` are never touched.
 *
 * Usage:
 *   node scripts/cleanup-orphan-files.js --dry-run
 *   node scripts/cleanup-orphan-files.js
 */

const crypto = require('crypto');
const { Client, Databases, Query } = require('node-appwrite');
require('dotenv').config();

const { isB2Configured, listAllObjects, deleteObject } = require('../services/storageService');

const DRY_RUN = process.argv.includes('--dry-run');
const GRACE_HOURS = Number(process.env.ORPHAN_GRACE_HOURS || 24);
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

async function getReferencedFileIds() {
    const referenced = new Set();
    const client = new Client()
        .setEndpoint(process.env.APPWRITE_ENDPOINT)
        .setProject(process.env.APPWRITE_PROJECT_ID)
        .setKey(process.env.APPWRITE_API_KEY);
    const db = new Databases(client);

    let colOffset = 0;
    const limit = 100;
    while (true) {
        const colRes = await db.listCollections(MEMORYLANES_DATABASE_ID, [
            Query.limit(limit),
            Query.offset(colOffset),
        ]);
        const cols = (colRes.collections || []).filter((c) => !NON_MEMORY_COLLECTION_IDS.has(c.$id));
        for (const col of cols) {
            let docOffset = 0;
            while (true) {
                const docRes = await db.listDocuments(MEMORYLANES_DATABASE_ID, col.$id, [
                    Query.limit(limit),
                    Query.offset(docOffset),
                ]);
                const docs = docRes.documents || [];
                for (const doc of docs) {
                    const files = Array.isArray(doc.files) ? doc.files : [];
                    for (const raw of files) {
                        if (raw) referenced.add(String(raw));
                        const dec = decryptServerFileId(raw);
                        if (dec) referenced.add(String(dec));
                    }
                }
                if (docs.length < limit) break;
                docOffset += limit;
            }
        }
        if ((colRes.collections || []).length < limit) break;
        colOffset += limit;
    }
    return referenced;
}

async function main() {
    if (!isB2Configured()) throw new Error('B2 storage is not configured.');
    if (!MEMORYLANES_DATABASE_ID) throw new Error('MEMORYLANES_DATABASE_ID is not configured.');

    const cutoffMs = Date.now() - GRACE_HOURS * 60 * 60 * 1000;
    const referenced = await getReferencedFileIds();
    const objects = await listAllObjects('memories/');

    let deleted = 0;
    for (const obj of objects) {
        const key = obj.Key;
        const fileId = key.split('/').pop();
        const modifiedMs = obj.LastModified ? new Date(obj.LastModified).getTime() : Date.now();
        if (referenced.has(fileId)) continue;
        if (modifiedMs > cutoffMs) continue;

        if (DRY_RUN) {
            console.log(`[DRY RUN] Would delete orphan: ${key}`);
        } else {
            await deleteObject(key);
            console.log(`[DELETED] ${key}`);
        }
        deleted++;
    }

    console.log(`Done. ${DRY_RUN ? 'Would delete' : 'Deleted'} ${deleted} orphan object(s) out of ${objects.length}.`);
}

main().catch((err) => {
    console.error('Cleanup failed:', err);
    process.exit(1);
});
