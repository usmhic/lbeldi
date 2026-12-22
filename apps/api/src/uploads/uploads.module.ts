import { Global, Module } from '@nestjs/common';
import { APP_CONFIG, type AppConfig } from '../config.js';
import { FILE_STORAGE, LocalFileStorage, S3FileStorage } from './storage.js';
import { UploadsController } from './uploads.controller.js';

@Global()
@Module({
  controllers: [UploadsController],
  providers: [
    {
      provide: FILE_STORAGE,
      inject: [APP_CONFIG],
      useFactory: (config: AppConfig) =>
        config.storageDriver === 's3'
          ? new S3FileStorage(config.s3)
          : new LocalFileStorage(config.uploadDir, config.apiPublicUrl),
    },
  ],
  exports: [FILE_STORAGE],
})
export class UploadsModule {}
