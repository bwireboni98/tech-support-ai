import {
  DeleteObjectCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { env, isStorageConfigured } from '../config/env.js';
import { HttpError } from '../utils/httpError.js';
import { logger } from '../utils/logger.js';

let s3Client = null;

export function getStorageClient() {
  if (!isStorageConfigured()) {
    throw new HttpError(
      503,
      'Neon Object Storage is not configured. Run `neon deploy` to pull AWS_* env vars.'
    );
  }

  if (!s3Client) {
    s3Client = new S3Client({
      region: env.storage.region,
      endpoint: env.storage.endpoint,
      forcePathStyle: true, // Required by Neon Object Storage
      credentials: {
        accessKeyId: env.storage.accessKeyId,
        secretAccessKey: env.storage.secretAccessKey
      }
    });
  }

  return s3Client;
}

export async function uploadObject({ key, body, contentType = 'application/octet-stream', bucket = env.storage.bucket }) {
  const client = getStorageClient();
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: contentType
    })
  );
  return { bucket, key };
}

export async function getObjectBytes({ key, bucket = env.storage.bucket }) {
  const client = getStorageClient();
  const res = await client.send(
    new GetObjectCommand({
      Bucket: bucket,
      Key: key
    })
  );
  return res.Body ? await res.Body.transformToByteArray() : new Uint8Array();
}

export async function createPresignedDownloadUrl({ key, expiresIn = 3600, bucket = env.storage.bucket }) {
  const client = getStorageClient();
  return getSignedUrl(
    client,
    new GetObjectCommand({
      Bucket: bucket,
      Key: key
    }),
    { expiresIn }
  );
}

export async function deleteObject({ key, bucket = env.storage.bucket }) {
  const client = getStorageClient();
  await client.send(
    new DeleteObjectCommand({
      Bucket: bucket,
      Key: key
    })
  );
}

export async function checkStorageHealth() {
  if (!isStorageConfigured()) {
    return { configured: false, status: 'not_configured', bucket: env.storage.bucket };
  }

  try {
    const client = getStorageClient();
    await client.send(
      new ListObjectsV2Command({
        Bucket: env.storage.bucket,
        MaxKeys: 1
      })
    );
    return { configured: true, status: 'ok', bucket: env.storage.bucket };
  } catch (err) {
    logger.error('Object storage health check failed', { error: err.message });
    return { configured: true, status: 'unavailable', bucket: env.storage.bucket };
  }
}
