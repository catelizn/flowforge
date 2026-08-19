import { Body, Controller, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AiService } from './ai.service';
import { AnalyzeWorkflowDto } from './dto/analyze-workflow.dto';
import { SuggestStepsDto } from './dto/suggest-steps.dto';

@ApiTags('ai')
@ApiBearerAuth()
@Controller('ai')
export class AiController {
  constructor(private aiService: AiService) {}

  @Post('analyze')
  analyze(@Body() dto: AnalyzeWorkflowDto) {
    return this.aiService.analyzeWorkflow(dto);
  }

  @Post('suggest-steps')
  suggestSteps(@Body() dto: SuggestStepsDto) {
    return this.aiService.suggestSteps(dto);
  }
}
