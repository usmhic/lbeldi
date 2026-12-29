import { Module } from '@nestjs/common';
import { OrdersModule } from '../orders/orders.module.js';
import { AdminController } from './admin.controller.js';
import { AdminService } from './admin.service.js';
import { AuditService } from './audit.service.js';
import { OverviewService } from './overview.service.js';

@Module({
  imports: [OrdersModule],
  controllers: [AdminController],
  providers: [AdminService, AuditService, OverviewService],
})
export class AdminModule {}
