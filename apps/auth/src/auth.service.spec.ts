import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { ClientProxy } from '@nestjs/microservices';
import { of } from 'rxjs';
import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { SignUpDto, LoginDto } from './dtos/auth.dto';
import { AUTH_MESSAGES } from './constants/auth.constants';
import * as bcrypt from 'bcrypt';

jest.mock('bcrypt');

describe('AuthService', () => {
  let service: AuthService;
  let userClient: ClientProxy;
  let jwtService: JwtService;
  let configService: ConfigService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: 'USER_SERVICE',
          useValue: {
            send: jest.fn(),
          },
        },
        {
          provide: 'STAFF_SERVICE',
          useValue: {
            send: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn().mockReturnValue('mocked-token'),
            verify: jest.fn().mockReturnValue({ id: '123', role: 'user' }),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockImplementation((key: string) => {
              const mockEnv = {
                'auth.jwt.user.secret': 'user-secret',
                'auth.jwt.user.expiresIn': '1h',
                'auth.jwt.refresh.secret': 'refresh-secret',
                'auth.jwt.refresh.expiresIn': '7d',
              };
              return mockEnv[key];
            }),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    userClient = module.get<ClientProxy>('USER_SERVICE');
    jwtService = module.get<JwtService>(JwtService);
    configService = module.get<ConfigService>(ConfigService);
  });

  describe('signUp', () => {
    it('should throw if user already exists', async () => {
      const dto: SignUpDto = {
        email: 'test@example.com',
        password: '123',
        username: 'test',
        firstName: 'John',
        lastName: 'Doe',
        avatar: '',
        phone: '',
      };

      jest.spyOn(userClient, 'send').mockReturnValueOnce(of({ _id: '123' }));

      await expect(service.signUp(dto)).rejects.toThrow(BadRequestException);
    });

    it('should create user and return with tokens', async () => {
      const dto: SignUpDto = {
        email: 'new@example.com',
        password: '123',
        username: 'new',
        firstName: 'John',
        lastName: 'Doe',
        avatar: '',
        phone: '',
      };

      jest
        .spyOn(userClient, 'send')
        .mockReturnValueOnce(of(null)) // No user exists
        .mockReturnValueOnce(of({ _id: '123', role: 'user' })); // Created user

      const result = await service.signUp(dto);

      expect(result.token).toBe('mocked-token');
      expect(result.refreshToken).toBe('mocked-token');
    });
  });

  describe('login', () => {
    it('should throw if user not found', async () => {
      const dto: LoginDto = {
        email: 'missing@example.com',
        password: 'wrong',
      };

      jest.spyOn(userClient, 'send').mockReturnValueOnce(of(null));

      await expect(service.login(dto)).rejects.toThrow(BadRequestException);
    });

    it('should throw if password is incorrect', async () => {
      const dto: LoginDto = {
        email: 'test@example.com',
        password: 'wrongpass',
      };

      jest
        .spyOn(userClient, 'send')
        .mockReturnValueOnce(of({ password: 'hashed' }));
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(service.login(dto)).rejects.toThrow(BadRequestException);
    });

    it('should return user with tokens if login is successful', async () => {
      const dto: LoginDto = {
        email: 'test@example.com',
        password: 'correct',
      };

      jest
        .spyOn(userClient, 'send')
        .mockReturnValueOnce(
          of({ _id: '123', password: 'hashed', role: 'user' }),
        );
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await service.login(dto);

      expect(result.token).toBe('mocked-token');
      expect(result.refreshToken).toBe('mocked-token');
    });
  });

  describe('refreshAccessToken', () => {
    it('should throw if user not found', async () => {
      (jwtService.verify as jest.Mock).mockReturnValue({ id: 'not-exist' });
      jest.spyOn(userClient, 'send').mockReturnValueOnce(of(null));

      await expect(service.refreshAccessToken('some-token')).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should return a new access token', async () => {
      (jwtService.verify as jest.Mock).mockReturnValue({ id: '123' });
      jest
        .spyOn(userClient, 'send')
        .mockReturnValueOnce(
          of({ _id: '123', email: 'a@b.com', role: 'user' }),
        );

      const token = await service.refreshAccessToken('refresh-token');

      expect(token).toBe('mocked-token');
    });
  });
});
