import { IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';
import { Prisma } from '../../generated/prisma/client';

export class AnalyzeWorkflowDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsObject()
  definition: Prisma.InputJsonValue;
}
