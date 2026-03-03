import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateMessageDto {
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  content?: string;
}
