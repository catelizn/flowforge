import { IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';
import { Prisma } from '../../generated/prisma/client';

export class UpdateWorkflowDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsObject()
  definition?: Prisma.InputJsonValue;

  @IsOptional()
  @IsString()
  status?: string;
}
