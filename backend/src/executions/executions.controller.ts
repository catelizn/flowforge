import { Controller, Get, Param, ParseIntPipe, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { ExecutionsService } from './executions.service';

interface AuthenticatedRequest extends Request {
  user: { id: string; email: string };
}

@ApiTags('executions')
@ApiBearerAuth()
@Controller('workflows/:workflowId/executions')
export class ExecutionsController {
  constructor(private executionsService: ExecutionsService) {}

  @Post()
  create(@Param('workflowId') workflowId: string, @Req() req: AuthenticatedRequest) {
    return this.executionsService.create(workflowId, req.user.id);
  }

  @Get()
  findByWorkflow(@Param('workflowId') workflowId: string, @Req() req: AuthenticatedRequest) {
    return this.executionsService.findByWorkflow(workflowId, req.user.id);
  }
}

@ApiTags('executions')
@ApiBearerAuth()
@Controller('executions')
export class ExecutionDetailController {
  constructor(private executionsService: ExecutionsService) {}

  @Get(':id')
  findOne(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
    return this.executionsService.findOne(id, req.user.id);
  }

  @Post(':id/checkpoints/:index/restore')
  restore(
    @Param('id') id: string,
    @Param('index', ParseIntPipe) index: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.executionsService.restore(id, index, req.user.id);
  }
}
