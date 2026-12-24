import {
  BadRequestException,
  Controller,
  HttpCode,
  Inject,
  PayloadTooLargeException,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { memoryStorage } from 'multer';
import type { UploadResponse } from '@lbeldi/shared';
import { Auth } from '../auth/decorators.js';
import { loadConfig } from '../config.js';
import { UnsupportedImageError, normalizeImage } from './image-processing.js';
import { FILE_STORAGE, type FileStorage } from './storage.js';

@ApiTags('uploads')
@Controller('uploads')
export class UploadsController {
  constructor(@Inject(FILE_STORAGE) private readonly storage: FileStorage) {}

  /** Upload one photo (product, logo, cover or story). Returns its public URL. */
  @Post()
  @ApiOperation({ summary: 'Upload a photo' })
  @HttpCode(201)
  @Auth('COOP_OWNER', 'ADMIN')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: loadConfig().uploadMaxBytes + 1, files: 1 },
    }),
  )
  async upload(@UploadedFile() file?: Express.Multer.File): Promise<UploadResponse> {
    if (!file) throw new BadRequestException('Send the image in a "file" field.');
    if (file.size > loadConfig().uploadMaxBytes) throw new PayloadTooLargeException();
    try {
      const image = await normalizeImage(file.buffer);
      const saved = await this.storage.save(image.data, 'webp');
      return { url: saved.url, width: image.width, height: image.height };
    } catch (error) {
      if (error instanceof UnsupportedImageError) throw new BadRequestException(error.message);
      throw error;
    }
  }
}
