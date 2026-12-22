import { CreateBucketCommand, PutBucketPolicyCommand, S3Client } from '@aws-sdk/client-s3';
import type { PutObjectCommand } from '@aws-sdk/client-s3';
import { describe, expect, it } from 'vitest';
import { type S3Config, loadConfig } from '../config.js';
import { S3FileStorage } from './storage.js';

const s3Config: S3Config = {
  bucket: 'photos',
  region: 'us-east-1',
  endpoint: '',
  accessKeyId: '',
  secretAccessKey: '',
  forcePathStyle: false,
  publicUrl: 'https://cdn.example.test',
};

describe('S3FileStorage', () => {
  it('uploads a WebP with a long cache and returns its public URL', async () => {
    const sent: PutObjectCommand[] = [];
    const storage = new S3FileStorage(s3Config, {
      send: async (command) => {
        sent.push(command);
        return {};
      },
    });

    const saved = await storage.save(Buffer.from('image'), 'webp');

    expect(saved.key).toMatch(/^[0-9a-f-]{36}\.webp$/);
    expect(saved.url).toBe(`https://cdn.example.test/${saved.key}`);
    expect(sent).toHaveLength(1);
    expect(sent[0].input).toMatchObject({
      Bucket: 'photos',
      Key: saved.key,
      ContentType: 'image/webp',
      CacheControl: 'public, max-age=31536000, immutable',
    });
  });
});

describe('storage settings', () => {
  it('keeps the local folder by default', () => {
    expect(loadConfig({}).storageDriver).toBe('local');
  });

  it('needs a bucket and a public URL for S3', () => {
    expect(() => loadConfig({ STORAGE_DRIVER: 's3' })).toThrow(/S3_BUCKET/);
    const config = loadConfig({
      STORAGE_DRIVER: 's3',
      S3_BUCKET: 'photos',
      S3_PUBLIC_URL: 'https://cdn.example.test/',
      S3_FORCE_PATH_STYLE: 'true',
    });
    expect(config.s3).toMatchObject({
      bucket: 'photos',
      publicUrl: 'https://cdn.example.test',
      forcePathStyle: true,
      region: 'us-east-1',
    });
  });

  it('rejects an unknown driver', () => {
    expect(() => loadConfig({ STORAGE_DRIVER: 'ftp' })).toThrow(/STORAGE_DRIVER/);
  });
});

// Runs against a real S3-compatible server when S3_TEST_ENDPOINT is set (CI starts SeaweedFS).
const endpoint = process.env.S3_TEST_ENDPOINT;
describe.skipIf(!endpoint)('S3FileStorage against a real server', () => {
  it('stores a photo that can be read back from its URL', async () => {
    const bucket = `lbeldi-test-${Date.now()}`;
    const config: S3Config = {
      ...s3Config,
      bucket,
      endpoint: endpoint!,
      accessKeyId: 'test',
      secretAccessKey: 'test',
      forcePathStyle: true,
      publicUrl: `${endpoint}/${bucket}`,
    };
    const client = new S3Client({
      region: config.region,
      endpoint: config.endpoint,
      forcePathStyle: true,
      credentials: { accessKeyId: 'test', secretAccessKey: 'test' },
    });
    await client.send(new CreateBucketCommand({ Bucket: bucket }));
    await client
      .send(
        new PutBucketPolicyCommand({
          Bucket: bucket,
          Policy: JSON.stringify({
            Version: '2012-10-17',
            Statement: [
              {
                Effect: 'Allow',
                Principal: '*',
                Action: ['s3:GetObject'],
                Resource: [`arn:aws:s3:::${bucket}/*`],
              },
            ],
          }),
        }),
      )
      .catch(() => undefined); // Servers without access control don't need a policy.

    const saved = await new S3FileStorage(config).save(Buffer.from('fake webp'), 'webp');
    const res = await fetch(saved.url);

    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('image/webp');
    expect(Buffer.from(await res.arrayBuffer()).toString()).toBe('fake webp');
  });
});
