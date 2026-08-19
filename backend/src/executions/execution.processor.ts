import { Logger } from '@nestjs/common';
import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { ExecutionsGateway } from './executions.gateway';

export const EXECUTION_QUEUE = 'workflow-execution';

interface ExecutionJobData {
  executionId: string;
}

interface WorkflowNode {
  id: string;
  type?: string;
}

interface WorkflowDefinition {
  nodes?: WorkflowNode[];
}

interface Checkpoint {
  step: number;
  nodeId: string;
  status: string;
  at: string;
}

@Processor(EXECUTION_QUEUE)
export class ExecutionProcessor extends WorkerHost {
  private readonly logger = new Logger(ExecutionProcessor.name);

  constructor(
    private prisma: PrismaService,
    private gateway: ExecutionsGateway,
  ) {
    super();
  }

  async process(job: Job<ExecutionJobData>) {
    const { executionId } = job.data;

    await this.prisma.execution.update({
      where: { id: executionId },
      data: { status: 'running' },
    });

    const execution = await this.prisma.execution.findUnique({
      where: { id: executionId },
      include: { workflow: true },
    });

    if (!execution) {
      return;
    }

    const definition = execution.workflow.definition as unknown as WorkflowDefinition;
    const nodes = definition?.nodes ?? [];

    const checkpoints = (execution.checkpoint as unknown as Checkpoint[] | null) ?? [];
    const logs = (execution.logs as unknown as string[] | null) ?? [];

    for (const [index, node] of nodes.entries()) {
      await new Promise((resolve) => setTimeout(resolve, 250));

      checkpoints.push({
        step: index + 1,
        nodeId: node.id,
        status: 'completed',
        at: new Date().toISOString(),
      });
      logs.push(`Step ${index + 1}/${nodes.length}: ${node.id} ${node.type ?? ''}`.trim());

      await this.prisma.execution.update({
        where: { id: executionId },
        data: {
          checkpoint: checkpoints as unknown as Prisma.InputJsonValue,
          logs,
        },
      });

      this.gateway.emitProgress(executionId, {
        step: index + 1,
        total: nodes.length,
        nodeId: node.id,
      });
    }

    await this.prisma.execution.update({
      where: { id: executionId },
      data: { status: 'completed', finishedAt: new Date() },
    });

    this.gateway.emitProgress(executionId, { status: 'completed' });
  }
}
