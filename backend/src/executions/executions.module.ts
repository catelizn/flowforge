import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { PrismaModule } from '../prisma/prisma.module';
import { ExecutionProcessor, EXECUTION_QUEUE } from './execution.processor';
import { ExecutionDetailController, ExecutionsController } from './executions.controller';
import { ExecutionsGateway } from './executions.gateway';
import { ExecutionsService } from './executions.service';

@Module({
  imports: [PrismaModule, BullModule.registerQueue({ name: EXECUTION_QUEUE })],
  controllers: [ExecutionsController, ExecutionDetailController],
  providers: [ExecutionsService, ExecutionProcessor, ExecutionsGateway],
  exports: [ExecutionsService],
})
export class ExecutionsModule {}
