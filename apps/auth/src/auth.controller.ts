import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';

import { LoginDto, SignUpDto } from './dtos/auth.dto';

import { Serialize } from '@common/interceptors/serialize.interceptor';
import { User, UserDocument } from 'apps/user/src/entities/user.entity';
import { GetUser } from 'decorators/get-user.decorator';
import { AuthGuard } from '@nestjs/passport';
import { Strategies } from 'constants/enum.const';
import { Staff, StaffDocument } from 'apps/staff/src/entities/staff.entity';
import { Response, Request } from 'express';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('/signup')
  @Serialize(User)
  async createUser(
    @Res({ passthrough: true }) res: Response,
    @Body() signUptDto: SignUpDto,
  ) {
    const user = await this.authService.signUp(signUptDto);

    res.cookie('refresh_token', user.refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      path: '/auth/refresh-token',
      maxAge: 5 * 24 * 60 * 60 * 1000,
    });
    return user;
  }

  @Post('/login')
  @Serialize(User)
  async createAuth(
    @Res({ passthrough: true }) res: Response,
    @Body() loginDto: LoginDto,
  ) {
    const user = await this.authService.login(loginDto);

    res.cookie('refresh_token', user.refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      path: '/auth/refresh-token',
      maxAge: 5 * 24 * 60 * 60 * 1000,
    });

    return user;
  }

  @Get('/user')
  @Serialize(User)
  @UseGuards(AuthGuard(Strategies.User))
  getUser(@GetUser() user: UserDocument) {
    return user;
  }
  @Get('/staff')
  @Serialize(User)
  @UseGuards(AuthGuard(Strategies.Staff))
  getStaff(@GetUser() user: StaffDocument) {
    return user;
  }

  @Post('/signup-staff')
  @Serialize(Staff)
  @UseGuards(AuthGuard(Strategies.Staff))
  async createStaff(
    @Res({ passthrough: true }) res: Response,
    @Body() signUpDto: SignUpDto,
  ) {
    const staff = await this.authService.createStaff(signUpDto);
    res.cookie('staff_refresh_token', staff.refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      path: '/auth/staff-refresh-token',
      maxAge: 5 * 24 * 60 * 60 * 1000,
    });
    return staff;
  }

  @Post('/login-staff')
  @Serialize(Staff)
  async staffLogin(
    @Res({ passthrough: true }) res: Response,
    @Body() loginDto: LoginDto,
  ) {
    const staff = await this.authService.staffLogin(loginDto);
    res.cookie('staff_refresh_token', staff.refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      path: '/auth/staff-refresh-token',
      maxAge: 5 * 24 * 60 * 60 * 1000,
    });
    return staff;
  }

  @Get('/get-all-users')
  @Serialize(User)
  @UseGuards(AuthGuard(Strategies.Staff))
  getAllUsers() {
    return this.authService.getAllUsers();
  }

  @Get('/refresh-token')
  async refreshAccessToken(@Req() req: Request, @Res() res: Response) {
    const refreshToken = req.cookies?.refresh_token;

    if (!refreshToken) {
      return res.status(401).json({ message: 'Refresh token not found' });
    }

    const token = await this.authService.refreshAccessToken(refreshToken);
    return res.status(200).json({ token });
  }

  @Get('/staff-refresh-token')
  async refreshAccessTokenStaff(@Req() req: Request, @Res() res: Response) {
    const refreshToken = req.cookies?.staff_refresh_token;

    if (!refreshToken) {
      return res.status(401).json({ message: 'Refresh token not found' });
    }

    const token = await this.authService.refreshAccessTokenStaff(refreshToken);

    return res.status(200).json({ token });
  }
}
