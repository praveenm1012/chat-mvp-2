import { IsString, IsBoolean, IsOptional, IsDate } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateRefreshTokenDto {
  @ApiProperty({ description: 'Hashed refresh token' })
  @IsString()
  tokenHash: string;

  @ApiProperty({ description: 'Token expiry date' })
  expiresAt: Date;

  @ApiProperty({ description: 'Whether the token is revoked' })
  @IsBoolean()
  revoked: boolean;
}

export class UpdateRefreshTokenDto {
  @ApiPropertyOptional({ description: 'Hashed refresh token' })
  @IsOptional()
  @IsString()
  tokenHash?: string;

  @ApiPropertyOptional({ description: 'Token expiry date' })
  @IsOptional()
  expiresAt?: Date;

  @ApiPropertyOptional({ description: 'Whether the token is revoked' })
  @IsOptional()
  @IsBoolean()
  revoked?: boolean;
}
