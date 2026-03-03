import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateChatMemberDto {
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  role?: string;
}
