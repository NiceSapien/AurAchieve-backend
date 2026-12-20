const crypto = require('crypto');
const {
    S3Client,
    PutObjectCommand,
    GetObjectCommand,
    HeadObjectCommand,
    DeleteObjectCommand,
    ListObjectsV2Command,
} = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');

function normalizeUrl(raw, fallback = '') {
    const trimmed = String(raw || fallback || '').trim().replace(/\/+$/, '');
    if (!trimmed) return '';
    return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

const B2_ENDPOINT = normalizeUrl(process.env.B2_ENDPOINT, 'https://s3.us-east-005.backblazeb2.com');
const B2_REGION = (process.env.B2_REGION || 'us-east-005').trim();
const B2_BUCKET = (process.env.B2_BUCKET || 'aurachieve').trim();
const MEDIA_BASE_URL = normalizeUrl(process.env.MEDIA_BASE_URL);
const MEDIA_SIGNING_SECRET = (process.env.MEDIA_SIGNING_SECRET || '').trim();

let cachedClient = null;

function isB2Configured() {
    return Boolean(
        process.env.B2_KEY_ID?.trim() &&
        process.env.B2_APPLICATION_KEY?.trim() &&
        B2_BUCKET &&
        B2_ENDPOINT
    );
}

function getS3Client() {
    if (!cachedClient) {
        if (!isB2Configured()) {
            throw new Error('Backblaze B2 credentials (B2_KEY_ID, B2_APPLICATION_KEY) are not configured.');
        }
        cachedClient = new S3Client({
            region: B2_REGION,
            endpoint: B2_ENDPOINT,
            credentials: {
                accessKeyId: process.env.B2_KEY_ID.trim(),
                secretAccessKey: process.env.B2_APPLICATION_KEY.trim(),
            },
            // Backblaze B2 works cleanly with path-style URLs.
            forcePathStyle: true,
        });
    }
    return cachedClient;
}

function sanitizeFileId(raw) {
    if (typeof raw !== 'string') return null;
    const trimmed = raw.trim();
    if (!trimmed || trimmed.length > 255) return null;
    if (trimmed.includes('..') || trimmed.includes('/') || trimmed.includes('\\')) return null;
    if (!/^[a-zA-Z0-9._-]+$/.test(trimmed)) return null;
    return trimmed;
}

function guessContentType(fileId, provided) {
    if (provided && typeof provided === 'string' && provided.trim()) {
        return provided.trim();
    }
    const lower = String(fileId || '').toLowerCase();
    if (lower.endsWith('.avif')) return 'image/avif';
    if (lower.endsWith('.webp')) return 'image/webp';
    if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
    if (lower.endsWith('.png')) return 'image/png';
    if (lower.endsWith('.gif')) return 'image/gif';
    if (lower.endsWith('.mp4') || lower.endsWith('.m4v')) return 'video/mp4';
    if (lower.endsWith('.mov')) return 'video/quicktime';
    if (lower.endsWith('.hevc')) return 'video/mp4';
    if (lower.endsWith('.webm')) return 'video/webm';
    if (lower.endsWith('.ogg') || lower.endsWith('.opus')) return 'audio/ogg';
    if (lower.endsWith('.m4a') || lower.endsWith('.aac')) return 'audio/aac';
    if (lower.endsWith('.mp3')) return 'audio/mpeg';
    if (lower.endsWith('.wav')) return 'audio/wav';
    return 'application/octet-stream';
}

function avatarKey(username) {
    return `avatars/${username}`;
}

function userMemoryKey(userId, fileId) {
    return `memories/${userId}/${fileId}`;
}

function legacyMemoryKey(fileId) {
    return `memories/${fileId}`;
}

function signMediaWorkerUrl(key, expiresIn = 3600) {
    const exp = Math.floor(Date.now() / 1000) + expiresIn;
    const encodedKey = key
        .split('/')
        .map((seg) => encodeURIComponent(seg))
        .join('/');
    const payload = `${key}:${exp}`;
    const sig = crypto
        .createHmac('sha256', MEDIA_SIGNING_SECRET)
        .update(payload)
        .digest('base64url');
    return `${MEDIA_BASE_URL}/${encodedKey}?exp=${exp}&sig=${sig}`;
}

async function getPresignedUploadUrl(key, { contentType, expiresIn = 900 } = {}) {
    const client = getS3Client();
    const command = new PutObjectCommand({
        Bucket: B2_BUCKET,
        Key: key,
        ContentType: contentType || 'application/octet-stream',
    });
    return getSignedUrl(client, command, { expiresIn });
}

async function getSignedReadUrl(key, { expiresIn = 3600, contentType } = {}) {
    // Prefer Cloudflare Worker custom domain (free Bandwidth Alliance egress + edge caching)
    // whenever both MEDIA_BASE_URL and MEDIA_SIGNING_SECRET are configured.
    if (MEDIA_BASE_URL && MEDIA_SIGNING_SECRET) {
        return signMediaWorkerUrl(key, expiresIn);
    }
    const client = getS3Client();
    const command = new GetObjectCommand({
        Bucket: B2_BUCKET,
        Key: key,
        ...(contentType ? { ResponseContentType: contentType } : {}),
    });
    return getSignedUrl(client, command, { expiresIn });
}

async function headObject(key) {
    const client = getS3Client();
    try {
        return await client.send(
            new HeadObjectCommand({
                Bucket: B2_BUCKET,
                Key: key,
            })
        );
    } catch (error) {
        const status = error?.$metadata?.httpStatusCode;
        if (status === 404 || error?.name === 'NotFound' || error?.name === 'NoSuchKey') {
            return null;
        }
        throw error;
    }
}

async function objectExists(key) {
    return (await headObject(key)) !== null;
}

async function resolveMemoryObjectKey(userId, fileId) {
    if (userId) {
        const scopedKey = userMemoryKey(userId, fileId);
        if (await objectExists(scopedKey)) {
            return scopedKey;
        }
    }
    const fallbackKey = legacyMemoryKey(fileId);
    if (await objectExists(fallbackKey)) {
        return fallbackKey;
    }
    return null;
}

async function deleteObject(key) {
    const client = getS3Client();
    await client.send(
        new DeleteObjectCommand({
            Bucket: B2_BUCKET,
            Key: key,
        })
    );
}

async function getObject(key, range) {
    const client = getS3Client();
    return client.send(
        new GetObjectCommand({
            Bucket: B2_BUCKET,
            Key: key,
            ...(range ? { Range: range } : {}),
        })
    );
}

async function putObject(key, body, contentType) {
    const client = getS3Client();
    return client.send(
        new PutObjectCommand({
            Bucket: B2_BUCKET,
            Key: key,
            Body: body,
            ContentType: contentType || 'application/octet-stream',
        })
    );
}

async function listAllObjects(prefix = '') {
    const client = getS3Client();
    const objects = [];
    let continuationToken;

    while (true) {
        const response = await client.send(
            new ListObjectsV2Command({
                Bucket: B2_BUCKET,
                Prefix: prefix || undefined,
                ContinuationToken: continuationToken,
            })
        );
        if (Array.isArray(response.Contents)) {
            objects.push(...response.Contents);
        }
        if (!response.IsTruncated || !response.NextContinuationToken) {
            break;
        }
        continuationToken = response.NextContinuationToken;
    }

    return objects;
}

module.exports = {
    B2_ENDPOINT,
    B2_REGION,
    B2_BUCKET,
    MEDIA_BASE_URL,
    isB2Configured,
    getS3Client,
    sanitizeFileId,
    guessContentType,
    avatarKey,
    userMemoryKey,
    legacyMemoryKey,
    getPresignedUploadUrl,
    getSignedReadUrl,
    headObject,
    objectExists,
    resolveMemoryObjectKey,
    deleteObject,
    getObject,
    putObject,
    listAllObjects,
};
