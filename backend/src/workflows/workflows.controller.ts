import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { CreateWorkflowDto } from './dto/create-workflow.dto';
import { ListWorkflowsDto } from './dto/list-workflows.dto';
import { UpdateWorkflowDto } from './dto/update-workflow.dto';
import { WorkflowsService } from './workflows.service';

interface AuthenticatedRequest extends Request {
  user: { id: string; email: string };
}

@ApiTags('workflows')
@ApiBearerAuth()
@Controller('workflows')
export class WorkflowsController {
  constructor(private workflowsService: WorkflowsService) {}

  @Get()
  findAll(@Req() req: AuthenticatedRequest, @Query() query: ListWorkflowsDto) {
    return this.workflowsService.findAll(req.user.id, query);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
    return this.workflowsService.findOne(id, req.user.id);
  }

  @Post()
  create(@Body() dto: CreateWorkflowDto, @Req() req: AuthenticatedRequest) {
    return this.workflowsService.create(req.user.id, dto);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateWorkflowDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.workflowsService.update(id, req.user.id, dto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
    await this.workflowsService.remove(id, req.user.id);
    return { message: 'Workflow deleted' };
  }
}
