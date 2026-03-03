import { IsString, IsBoolean, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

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
