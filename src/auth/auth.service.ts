import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { User } from './entities/user.entity';
import { RefreshToken } from './entities/refreshtoken.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshDto } from './dto/refresh.dto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepository: Repository<RefreshToken>,

    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(dto: RegisterDto): Promise<{ access_token: string; refresh_token: string }> {
    this.logger.log(`Register attempt for email: ${dto.email}`);
    try {
      const existing = await this.userRepository.findOne({ where: { email: dto.email } });
      if (existing) {
        this.logger.warn(`Registration failed — email already in use: ${dto.email}`);
        throw new ConflictException('Email already in use');
      }

      const passwordHash = await bcrypt.hash(dto.password, 12);
      const user = this.userRepository.create({
        email: dto.email,
        passwordHash,
      });
      await this.userRepository.save(user);
      this.logger.log(`User registered successfully: ${dto.email}`);

      return this.issueTokens(user);
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      this.logger.error(`Unexpected error during registration for ${dto.email}`, (error as Error).stack);
      throw error;
    }
  }

  async login(dto: LoginDto): Promise<{ access_token: string; refresh_token: string }> {
    this.logger.log(`Login attempt for email: ${dto.email}`);
    try {
      const user = await this.userRepository.findOne({ where: { email: dto.email } });
      if (!user) {
        this.logger.warn(`Login failed — user not found: ${dto.email}`);
        throw new UnauthorizedException('Invalid credentials');
      }

      const passwordValid = await bcrypt.compare(dto.password, user.passwordHash);
      if (!passwordValid) {
        this.logger.warn(`Login failed — invalid password for: ${dto.email}`);
        throw new UnauthorizedException('Invalid credentials');
      }

      this.logger.log(`Login successful for: ${dto.email}`);
      return this.issueTokens(user);
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      this.logger.error(`Unexpected error during login for ${dto.email}`, (error as Error).stack);
      throw error;
    }
  }

  async refresh(dto: RefreshDto): Promise<{ access_token: string; refresh_token: string }> {
    this.logger.log('Token refresh attempt');
    try {
      const tokenHash = this.hashToken(dto.refresh_token);

      const storedToken = await this.refreshTokenRepository.findOne({
        where: { tokenHash, revoked: false },
        relations: ['user'],
      });

      if (!storedToken) {
        this.logger.warn('Token refresh failed — token not found or already revoked');
        throw new UnauthorizedException('Invalid or expired refresh token');
      }

      if (new Date() > storedToken.expiresAt) {
        storedToken.revoked = true;
        await this.refreshTokenRepository.save(storedToken);
        this.logger.warn(`Token refresh failed — token expired for user id: ${storedToken.user.id}`);
        throw new UnauthorizedException('Refresh token expired');
      }

      // Revoke old token (rotation)
      storedToken.revoked = true;
      await this.refreshTokenRepository.save(storedToken);

      const user = storedToken.user;
      this.logger.log(`Token refreshed successfully for user id: ${user.id}`);
      return this.issueTokens(user);
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      this.logger.error('Unexpected error during token refresh', (error as Error).stack);
      throw error;
    }
  }

  private async issueTokens(user: User): Promise<{ access_token: string; refresh_token: string }> {
    const payload = { sub: user.id, email: user.email };
    const accessToken = this.jwtService.sign(payload);

    const rawRefreshToken = crypto.randomBytes(64).toString('hex');
    const tokenHash = this.hashToken(rawRefreshToken);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    const refreshToken = this.refreshTokenRepository.create({
      user,
      tokenHash,
      expiresAt,
      revoked: false,
    });
    await this.refreshTokenRepository.save(refreshToken);
    this.logger.log(`Issued new token pair for user id: ${user.id}`);

    return {
      access_token: accessToken,
      refresh_token: rawRefreshToken,
    };
  }

  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }
}
