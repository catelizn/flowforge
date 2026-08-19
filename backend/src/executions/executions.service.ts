import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { EXECUTION_QUEUE } from './execution.processor';

@Injectable()
export class ExecutionsService {
  constructor(
    private prisma: PrismaService,
    @InjectQueue(EXECUTION_QUEUE) private executionQueue: Queue,
  ) {}

  async create(workflowId: string, userId: string) {
    const workflow = await this.prisma.workflow.findFirst({
      where: { id: workflowId, userId },
    });
    if (!workflow) {
      throw new NotFoundException('Workflow not found');
    }

    const execution = await this.prisma.execution.create({
      data: { workflowId, status: 'pending' },
    });

    await this.executionQueue.add('run', { executionId: execution.id });

    return execution;
  }

  findByWorkflow(workflowId: string, userId: string) {
    return this.prisma.execution.findMany({
      where: { workflow: { id: workflowId, userId } },
      orderBy: { startedAt: 'desc' },
    });
  }

  async findOne(id: string, userId: string) {
    const execution = await this.prisma.execution.findFirst({
      where: { id, workflow: { userId } },
      include: { workflow: true },
    });
    if (!execution) {
      throw new NotFoundException('Execution not found');
    }
    return execution;
  }

  async restore(id: string, checkpointIndex: number, userId: string) {
    const execution = await this.findOne(id, userId);

    const checkpoints = (execution.checkpoint as unknown as unknown[] | null) ?? [];

    if (checkpointIndex < 0 || checkpointIndex >= checkpoints.length) {
      throw new NotFoundException('Checkpoint not found');
    }

    return this.prisma.execution.update({
      where: { id },
      data: {
        status: 'restored',
        checkpoint: checkpoints.slice(0, checkpointIndex + 1) as Prisma.InputJsonValue,
      },
    });
  }
}
