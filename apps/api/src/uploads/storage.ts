import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import type { S3Config } from '../config.js';

/**
 * Where uploaded files live. LocalFileStorage writes to a folder that the API serves at
 * /uploads: simple, but tied to one server. S3FileStorage writes to S3-compatible object
 * storage, so several API instances can share the photos and a CDN can serve them.
 */
export interface FileStorage {
  save(data: Buffer, extension: string): Promise<{ key: string; url: string }>;
}

export const FILE_STORAGE = Symbol('FILE_STORAGE');

export class LocalFileStorage implements FileStorage {
  readonly directory: string;

  constructor(
    directory: string,
    private readonly publicBaseUrl: string,
  ) {
    this.directory = resolve(directory);
  }

  async save(data: Buffer, extension: string): Promise<{ key: string; url: string }> {
    await mkdir(this.directory, { recursive: true });
    const key = `${randomUUID()}.${extension}`;
    await writeFile(resolve(this.directory, key), data, { flag: 'wx' });
    return { key, url: `${this.publicBaseUrl}/uploads/${key}` };
  }
}

const CONTENT_TYPES: Record<string, string> = {
  webp: 'image/webp',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
};

/** The one S3 call the storage needs, so tests can stand in for the client. */
export interface S3Sender {
  send(command: PutObjectCommand): Promise<unknown>;
}

export class S3FileStorage implements FileStorage {
  private readonly client: S3Sender;

  constructor(
    private readonly config: S3Config,
    client?: S3Sender,
  ) {
    this.client =
      client ??
      new S3Client({
        region: config.region,
        endpoint: config.endpoint || undefined,
        forcePathStyle: config.forcePathStyle,
        credentials: config.accessKeyId
          ? { accessKeyId: config.accessKeyId, secretAccessKey: config.secretAccessKey }
          : undefined,
      });
  }

  async save(data: Buffer, extension: string): Promise<{ key: string; url: string }> {
    const key = `${randomUUID()}.${extension}`;
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.config.bucket,
        Key: key,
        Body: data,
        ContentType: CONTENT_TYPES[extension] ?? 'application/octet-stream',
        // Names are random and never reused, so browsers and CDNs can keep them forever.
        CacheControl: 'public, max-age=31536000, immutable',
      }),
    );
    return { key, url: `${this.config.publicUrl}/${key}` };
  }
}
