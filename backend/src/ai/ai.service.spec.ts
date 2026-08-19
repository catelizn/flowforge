import { ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { AiService } from './ai.service';

describe('AiService', () => {
  let service: AiService;
  const fetchMock = jest.fn();
  const originalFetch = global.fetch;

  const config = {
    get: jest.fn((key: string) => {
      const values: Record<string, string> = {
        AI_BASE_URL: 'http://localhost:11434/v1',
        AI_MODEL: 'llama3.2',
        AI_API_KEY: '',
      };
      return values[key];
    }),
  };

  beforeAll(() => {
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  beforeEach(async () => {
    jest.clearAllMocks();

    const moduleRef = await Test.createTestingModule({
      providers: [AiService, { provide: ConfigService, useValue: config }],
    }).compile();

    service = moduleRef.get(AiService);
  });

  it('returns analysis from the model response', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ choices: [{ message: { content: 'looks fine' } }] }),
    });

    const result = await service.analyzeWorkflow({
      name: 'W',
      definition: {},
    });

    expect(result).toEqual({ analysis: 'looks fine' });
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/chat/completions'),
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('parses step suggestions as JSON', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [{ message: { content: '[{"id":"a","type":"fetch"}]' } }],
      }),
    });

    const result = await service.suggestSteps({ task: 'send emails' });

    expect(result.steps).toHaveLength(1);
  });

  it('falls back to raw text when the model returns invalid JSON', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [{ message: { content: 'sorry, no steps' } }],
      }),
    });

    const result = await service.suggestSteps({ task: 'send emails' });

    expect(result.steps).toEqual([]);
    expect(result.raw).toBe('sorry, no steps');
  });

  it('throws 503 when the AI service is unreachable', async () => {
    fetchMock.mockRejectedValue(new Error('ECONNREFUSED'));

    await expect(service.analyzeWorkflow({ name: 'W', definition: {} })).rejects.toThrow(
      ServiceUnavailableException,
    );
  });

  it('reports availability via /api/tags', async () => {
    fetchMock.mockResolvedValue({ ok: true });

    await expect(service.isAvailable()).resolves.toBe(true);
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/api/tags'), expect.anything());
  });
});
