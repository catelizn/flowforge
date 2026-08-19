import { IsNotEmpty, IsString } from 'class-validator';

export class SuggestStepsDto {
  @IsString()
  @IsNotEmpty()
  task: string;
}
