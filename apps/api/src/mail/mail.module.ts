import { Global, Module } from '@nestjs/common';
import { MailService } from './mail.service.js';
import { NotificationsService } from './notifications.service.js';

@Global()
@Module({
  providers: [MailService, NotificationsService],
  exports: [MailService, NotificationsService],
})
export class MailModule {}
