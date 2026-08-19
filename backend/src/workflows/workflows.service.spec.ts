import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { WorkflowsService } from './workflows.service';

describe('WorkflowsService', () => {
  let service: WorkflowsService;

  const prisma = {
    workflow: {
      findMany: jest.fn(),
      count: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const moduleRef = await Test.createTestingModule({
      providers: [WorkflowsService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = moduleRef.get(WorkflowsService);
  });

  it('returns paginated results with meta', async () => {
    prisma.workflow.findMany.mockResolvedValue([{ id: '1' }]);
    prisma.workflow.count.mockResolvedValue(7);

    const result = await service.findAll('user-1', { page: 2, limit: 5 });

    expect(result.data).toHaveLength(1);
    expect(result.meta).toEqual({ page: 2, limit: 5, total: 7, totalPages: 2 });
  });

  it('throws when the workflow does not belong to the user', async () => {
    prisma.workflow.findFirst.mockResolvedValue(null);

    await expect(service.findOne('missing', 'user-1')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('scopes created workflows to the current user', async () => {
    prisma.workflow.create.mockResolvedValue({ id: '1' });

    await service.create('user-1', { name: 'W', definition: {} });

    expect(prisma.workflow.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ userId: 'user-1' }),
    });
  });
});
