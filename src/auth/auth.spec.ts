import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { User } from './entities/user.entity';
import { RefreshToken } from './entities/refreshtoken.entity';

describe('Auth', () => {
  let service: AuthService;
  let controller: AuthController;
  let userRepository: jest.Mocked<Repository<User>>;
  let refreshTokenRepository: jest.Mocked<Repository<RefreshToken>>;
  let jwtService: jest.Mocked<JwtService>;

  const mockUserRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    save: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    findOneOrFail: jest.fn(),
  };

  const mockRefreshTokenRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    save: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    findOneOrFail: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn().mockReturnValue('mock.access.token'),
    verify: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn().mockReturnValue('test-secret'),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        AuthService,
        { provide: getRepositoryToken(User), useValue: mockUserRepository },
        { provide: getRepositoryToken(RefreshToken), useValue: mockRefreshTokenRepository },
        { provide: JwtService, useValue: mockJwtService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    controller = module.get<AuthController>(AuthController);
    userRepository = module.get(getRepositoryToken(User));
    refreshTokenRepository = module.get(getRepositoryToken(RefreshToken));
    jwtService = module.get(JwtService);
  });

  // ── Register ──────────────────────────────────────────────────────────────

  describe('register', () => {
    const registerDto = { email: 'test@example.com', password: 'password123' };

    it('should register a new user and return tokens', async () => {
      const mockUser = { id: 1, email: registerDto.email, passwordHash: 'hashed' } as User;
      const mockRefreshToken = {
        id: 1,
        tokenHash: 'hash',
        expiresAt: new Date(),
        revoked: false,
      } as RefreshToken;

      mockUserRepository.findOne.mockResolvedValue(null);
      mockUserRepository.create.mockReturnValue(mockUser);
      mockUserRepository.save.mockResolvedValue(mockUser);
      mockRefreshTokenRepository.create.mockReturnValue(mockRefreshToken);
      mockRefreshTokenRepository.save.mockResolvedValue(mockRefreshToken);
      mockJwtService.sign.mockReturnValue('mock.access.token');

      const result = await service.register(registerDto);

      expect(result).toHaveProperty('access_token');
      expect(result).toHaveProperty('refresh_token');
      expect(result.access_token).toBe('mock.access.token');
      expect(mockUserRepository.findOne).toHaveBeenCalledWith({ where: { email: registerDto.email } });
      expect(mockUserRepository.save).toHaveBeenCalled();
    });

    it('should throw ConflictException if email already exists', async () => {
      const existingUser = { id: 1, email: registerDto.email } as User;
      mockUserRepository.findOne.mockResolvedValue(existingUser);

      await expect(service.register(registerDto)).rejects.toThrow(ConflictException);
    });
  });

  // ── Login ─────────────────────────────────────────────────────────────────

  describe('login', () => {
    const loginDto = { email: 'test@example.com', password: 'password123' };

    it('should login and return tokens for valid credentials', async () => {
      const hashedPassword = await bcrypt.hash(loginDto.password, 12);
      const mockUser = { id: 1, email: loginDto.email, passwordHash: hashedPassword } as User;
      const mockRefreshToken = {
        id: 1,
        tokenHash: 'hash',
        expiresAt: new Date(),
        revoked: false,
      } as RefreshToken;

      mockUserRepository.findOne.mockResolvedValue(mockUser);
      mockRefreshTokenRepository.create.mockReturnValue(mockRefreshToken);
      mockRefreshTokenRepository.save.mockResolvedValue(mockRefreshToken);
      mockJwtService.sign.mockReturnValue('mock.access.token');

      const result = await service.login(loginDto);

      expect(result).toHaveProperty('access_token');
      expect(result).toHaveProperty('refresh_token');
      expect(result.access_token).toBe('mock.access.token');
    });

    it('should throw UnauthorizedException if user not found', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);

      await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException if password is incorrect', async () => {
      const hashedPassword = await bcrypt.hash('differentpassword', 12);
      const mockUser = { id: 1, email: loginDto.email, passwordHash: hashedPassword } as User;
      mockUserRepository.findOne.mockResolvedValue(mockUser);

      await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
    });
  });

  // ── Refresh ───────────────────────────────────────────────────────────────

  describe('refresh', () => {
    const rawToken = 'a'.repeat(128);
    const refreshDto = { refresh_token: rawToken };

    it('should rotate refresh token and return new tokens', async () => {
      const mockUser = { id: 1, email: 'test@example.com' } as User;
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 30);

      const mockStoredToken = {
        id: 1,
        tokenHash: 'hash',
        expiresAt: futureDate,
        revoked: false,
        user: mockUser,
      } as RefreshToken;

      const newMockRefreshToken = {
        id: 2,
        tokenHash: 'newhash',
        expiresAt: futureDate,
        revoked: false,
        user: mockUser,
      } as RefreshToken;

      mockRefreshTokenRepository.findOne.mockResolvedValue(mockStoredToken);
      mockRefreshTokenRepository.save
        .mockResolvedValueOnce({ ...mockStoredToken, revoked: true })
        .mockResolvedValueOnce(newMockRefreshToken);
      mockRefreshTokenRepository.create.mockReturnValue(newMockRefreshToken);
      mockJwtService.sign.mockReturnValue('new.access.token');

      const result = await service.refresh(refreshDto);

      expect(result).toHaveProperty('access_token');
      expect(result).toHaveProperty('refresh_token');
      expect(result.access_token).toBe('new.access.token');
    });

    it('should throw UnauthorizedException if refresh token not found', async () => {
      mockRefreshTokenRepository.findOne.mockResolvedValue(null);

      await expect(service.refresh(refreshDto)).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException if refresh token is expired', async () => {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 1);

      const mockStoredToken = {
        id: 1,
        tokenHash: 'hash',
        expiresAt: pastDate,
        revoked: false,
        user: { id: 1 } as User,
      } as RefreshToken;

      mockRefreshTokenRepository.findOne.mockResolvedValue(mockStoredToken);
      mockRefreshTokenRepository.save.mockResolvedValue({ ...mockStoredToken, revoked: true });

      await expect(service.refresh(refreshDto)).rejects.toThrow(UnauthorizedException);
    });
  });

  // ── Controller delegation ─────────────────────────────────────────────────

  describe('AuthController', () => {
    it('should delegate register to service', async () => {
      const dto = { email: 'a@b.com', password: 'password123' };
      const tokens = { access_token: 'at', refresh_token: 'rt' };
      jest.spyOn(service, 'register').mockResolvedValue(tokens);

      const result = await controller.register(dto);
      expect(service.register).toHaveBeenCalledWith(dto);
      expect(result).toEqual(tokens);
    });

    it('should delegate login to service', async () => {
      const dto = { email: 'a@b.com', password: 'password123' };
      const tokens = { access_token: 'at', refresh_token: 'rt' };
      jest.spyOn(service, 'login').mockResolvedValue(tokens);

      const result = await controller.login(dto);
      expect(service.login).toHaveBeenCalledWith(dto);
      expect(result).toEqual(tokens);
    });

    it('should delegate refresh to service', async () => {
      const dto = { refresh_token: 'some-token' };
      const tokens = { access_token: 'at', refresh_token: 'rt' };
      jest.spyOn(service, 'refresh').mockResolvedValue(tokens);

      const result = await controller.refresh(dto);
      expect(service.refresh).toHaveBeenCalledWith(dto);
      expect(result).toEqual(tokens);
    });
  });
});
