import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { LoginDto, SignUpDto } from './dtos/auth.dto';
import { Response, Request } from 'express';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService;

  const mockAuthService = {
    signUp: jest.fn(),
    login: jest.fn(),
    staffLogin: jest.fn(),
    createStaff: jest.fn(),
    refreshAccessToken: jest.fn(),
    refreshAccessTokenStaff: jest.fn(),
    getAllUsers: jest.fn(),
  };

  const mockResponse = (): Partial<Response> => {
    const res: Partial<Response> = {};
    res.cookie = jest.fn().mockReturnThis();
    res.status = jest.fn().mockReturnThis();
    res.json = jest.fn().mockReturnThis();
    return res;
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: mockAuthService }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
  });

  describe('createUser (signup)', () => {
    it('should call signUp and set refresh token cookie', async () => {
      const dto: SignUpDto = {
        email: 'user@example.com',
        password: '123',
        username: 'user',
        firstName: 'First',
        lastName: 'Last',
        avatar: '',
        phone: '',
      };

      const mockUser = { refreshToken: 'refresh-token', token: 'access-token' };
      mockAuthService.signUp.mockResolvedValue(mockUser);
      const res = mockResponse() as Response;

      const result = await controller.createUser(res, dto);

      expect(mockAuthService.signUp).toHaveBeenCalledWith(dto);
      expect(res.cookie).toHaveBeenCalledWith(
        'refresh_token',
        'refresh-token',
        expect.any(Object),
      );
      expect(result).toBe(mockUser);
    });
  });

  describe('createAuth (login)', () => {
    it('should call login and set refresh token cookie', async () => {
      const dto: LoginDto = {
        email: 'user@example.com',
        password: '123',
      };

      const mockUser = { refreshToken: 'refresh-token', token: 'access-token' };
      mockAuthService.login.mockResolvedValue(mockUser);
      const res = mockResponse() as Response;

      const result = await controller.createAuth(res, dto);

      expect(mockAuthService.login).toHaveBeenCalledWith(dto);
      expect(res.cookie).toHaveBeenCalled();
      expect(result).toBe(mockUser);
    });
  });

  describe('staffLogin', () => {
    it('should login staff and set cookie', async () => {
      const dto: LoginDto = { email: 'staff@example.com', password: '123' };
      const mockStaff = { refreshToken: 'staff-refresh', token: 'staff-token' };
      mockAuthService.staffLogin.mockResolvedValue(mockStaff);

      const res = mockResponse() as Response;
      const result = await controller.staffLogin(res, dto);

      expect(mockAuthService.staffLogin).toHaveBeenCalledWith(dto);
      expect(res.cookie).toHaveBeenCalledWith(
        'staff_refresh_token',
        'staff-refresh',
        expect.any(Object),
      );
      expect(result).toBe(mockStaff);
    });
  });

  describe('refreshAccessToken', () => {
    it('should return 401 if no cookie found', async () => {
      const req = { cookies: {} } as Request;
      const res = mockResponse() as Response;

      await controller.refreshAccessToken(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Refresh token not found',
      });
    });

    it('should return token if valid refresh token provided', async () => {
      const req = { cookies: { refresh_token: 'valid-token' } } as Request;
      const res = mockResponse() as Response;
      mockAuthService.refreshAccessToken.mockResolvedValue('new-token');

      await controller.refreshAccessToken(req, res);

      expect(mockAuthService.refreshAccessToken).toHaveBeenCalledWith(
        'valid-token',
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ token: 'new-token' });
    });
  });

  describe('refreshAccessTokenStaff', () => {
    it('should return 401 if no staff refresh token found', async () => {
      const req = { cookies: {} } as Request;
      const res = mockResponse() as Response;

      await controller.refreshAccessTokenStaff(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Refresh token not found',
      });
    });

    it('should return token if staff refresh token is valid', async () => {
      const req = {
        cookies: { staff_refresh_token: 'staff-token' },
      } as Request;
      const res = mockResponse() as Response;
      mockAuthService.refreshAccessTokenStaff.mockResolvedValue(
        'new-staff-token',
      );

      await controller.refreshAccessTokenStaff(req, res);

      expect(mockAuthService.refreshAccessTokenStaff).toHaveBeenCalledWith(
        'staff-token',
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ token: 'new-staff-token' });
    });
  });

  describe('getAllUsers', () => {
    it('should return list of users', async () => {
      const users = [{ email: 'user1' }, { email: 'user2' }];
      mockAuthService.getAllUsers.mockResolvedValue(users);

      const result = await controller.getAllUsers();

      expect(mockAuthService.getAllUsers).toHaveBeenCalled();
      expect(result).toBe(users);
    });
  });
});
