import { Module } from '@nestjs/common';
import { AdminModule } from './admin/admin.module.js';
import { AuthModule } from './auth/auth.module.js';
import { ConfigModule } from './config.module.js';
import { CooperativesModule } from './cooperatives/cooperatives.module.js';
import { OrdersModule } from './orders/orders.module.js';
import { PaymentsModule } from './payments/payments.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ProductsModule } from './products/products.module.js';
import { RatesController } from './rates/rates.controller.js';

@Module({
  imports: [
    ConfigModule,
    PrismaModule,
    PaymentsModule,
    AuthModule,
    CooperativesModule,
    ProductsModule,
    OrdersModule,
    AdminModule,
  ],
  controllers: [RatesController],
})
export class AppModule {}
