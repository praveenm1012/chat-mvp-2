import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateChatDto {
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  name?: string;
}
