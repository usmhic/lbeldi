import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

/**
 * Where uploaded files live. The local driver writes to a folder that the API serves at
 * /uploads. To use object storage (S3, R2, MinIO…), implement this interface and return
 * the object's public URL from save().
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
