import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AnalyzeWorkflowDto } from './dto/analyze-workflow.dto';
import { SuggestStepsDto } from './dto/suggest-steps.dto';

interface ChatMessage {
  role: 'system' | 'user';
  content: string;
}

@Injectable()
export class AiService {
  constructor(private config: ConfigService) {}

  async analyzeWorkflow(dto: AnalyzeWorkflowDto) {
    const analysis = await this.chat([
      {
        role: 'system',
        content:
          'You are a workflow engineering expert. Review the workflow below and point out risks, missing steps and improvements. Keep the answer under 200 words.',
      },
      { role: 'user', content: JSON.stringify(dto) },
    ]);

    return { analysis };
  }

  async suggestSteps(dto: SuggestStepsDto) {
    const content = await this.chat([
      {
        role: 'system',
        content:
          'You generate workflow steps as a JSON array of objects with id and type. Answer with JSON only, no explanations.',
      },
      { role: 'user', content: dto.task },
    ]);

    try {
      return { steps: JSON.parse(content) };
    } catch {
      return { steps: [], raw: content };
    }
  }

  async isAvailable(): Promise<boolean> {
    try {
      const baseUrl = this.config.get<string>('AI_BASE_URL') || 'http://localhost:11434/v1';
      const root = baseUrl.replace(/\/v1\/?$/, '');

      const response = await fetch(`${root}/api/tags`, {
        signal: AbortSignal.timeout(2000),
      });

      return response.ok;
    } catch {
      return false;
    }
  }

  private async chat(messages: ChatMessage[]): Promise<string> {
    const baseUrl = this.config.get<string>('AI_BASE_URL') || 'http://localhost:11434/v1';
    const model = this.config.get<string>('AI_MODEL') || 'llama3.2';
    const apiKey = this.config.get<string>('AI_API_KEY');

    try {
      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
        },
        body: JSON.stringify({ model, messages, stream: false }),
      });

      if (!response.ok) {
        throw new ServiceUnavailableException(
          'AI service is not available. Start Ollama or check AI_BASE_URL.',
        );
      }

      const data = await response.json();
      return data.choices?.[0]?.message?.content ?? '';
    } catch (error) {
      if (error instanceof ServiceUnavailableException) {
        throw error;
      }
      throw new ServiceUnavailableException(
        'AI service is not reachable. Start Ollama or check AI_BASE_URL.',
      );
    }
  }
}
