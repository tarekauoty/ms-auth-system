import {
  BadRequestException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import axios from 'axios';

import { LoginDto, SignUpDto } from './dtos/auth.dto';
import { ClientProxy } from '@nestjs/microservices';
import { lastValueFrom } from 'rxjs';
import { compare } from 'bcrypt';
import { AUTH_MESSAGES } from './constants/auth.constants';

@Injectable()
export class AuthService {
  constructor(
    @Inject('USER_SERVICE') private readonly userClient: ClientProxy,
    @Inject('STAFF_SERVICE') private readonly staffClient: ClientProxy,
    public jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {
    console.log('AuthService initialized!');
  }

  async signUp(signUpDto: SignUpDto) {
    const response = await lastValueFrom(
      this.userClient.send(AUTH_MESSAGES.FIND_BY_EMAIL, signUpDto.email),
    );

    if (response) {
      throw new BadRequestException('User already exists');
    }

    const user = await lastValueFrom(
      this.userClient.send(AUTH_MESSAGES.CREATE_USER, signUpDto),
    );

    const token = this.jwtService.sign(
      { id: user._id, role: user.role },
      {
        secret: this.configService.get<string>('auth.jwt.user.secret'),
        expiresIn: this.configService.get<string>('auth.jwt.user.expiresIn'),
      },
    );

    const refreshToken = this.jwtService.sign(
      { id: user._id, role: user.role },
      {
        secret:
          this.configService.get<string>('auth.jwt.refresh.secret') ||
          process.env.REFRESH_TOKEN_SECRET,
        expiresIn: this.configService.get<string>('auth.jwt.refresh.expiresIn'),
      },
    );

    user.token = token;
    user.refreshToken = refreshToken;

    return user;
  }

  async login(loginDto: LoginDto) {
    const user = await lastValueFrom(
      this.userClient.send(AUTH_MESSAGES.FIND_BY_EMAIL, loginDto.email),
    );
    if (!user) throw new BadRequestException('email or password is incorrect');

    const passwordMatch = await compare(loginDto.password, user.password);

    if (!passwordMatch)
      throw new BadRequestException('email or password is incorrect');

    const token = this.jwtService.sign(
      { id: user._id, role: user.role },
      {
        secret: this.configService.get<string>('auth.jwt.user.secret'),
        expiresIn: this.configService.get<string>('auth.jwt.user.expiresIn'),
      },
    );

    const refreshToken = this.jwtService.sign(
      { id: user._id, role: user.role },
      {
        secret: this.configService.get<string>('auth.jwt.refresh.secret'),
        expiresIn: this.configService.get<string>('auth.jwt.refresh.expiresIn'),
      },
    );

    user.token = token;
    user.refreshToken = refreshToken;

    return user;
  }

  async staffLogin(loginDto: LoginDto) {
    const user = await lastValueFrom(
      this.staffClient.send(AUTH_MESSAGES.FIND_STAFF_BY_EMAIL, loginDto.email),
    );
    if (!user) {
      throw new BadRequestException('email or password is incorrect');
    }
    const passwordMatch = await compare(loginDto.password, user.password);

    if (!passwordMatch)
      throw new BadRequestException('email or password is incorrect');

    const token = this.jwtService.sign(
      { id: user._id, email: user.email, role: user.role },
      {
        secret: this.configService.get<string>('auth.jwt.staff.secret'),
        expiresIn: this.configService.get<string>('auth.jwt.staff.expiresIn'),
      },
    );

    const refreshToken = this.jwtService.sign(
      { id: user._id, email: user.email, role: user.role },
      {
        secret: this.configService.get<string>('auth.jwt.refresh.secret'),
        expiresIn: this.configService.get<string>('auth.jwt.refresh.expiresIn'),
      },
    );

    user.token = token;
    user.refreshToken = refreshToken;

    return user;
  }

  async createStaff(signUpDto: SignUpDto) {
    const user = await lastValueFrom(
      this.staffClient.send(AUTH_MESSAGES.FIND_STAFF_BY_EMAIL, signUpDto.email),
    );
    if (user) throw new BadRequestException('Staff already exists');

    const staff = await lastValueFrom(
      this.staffClient.send(AUTH_MESSAGES.CREATE_STAFF, signUpDto),
    );

    const token = this.jwtService.sign(
      { id: staff._id, email: staff.email, role: staff.role },
      {
        secret: this.configService.get<string>('auth.jwt.staff.secret'),
        expiresIn: this.configService.get<string>('auth.jwt.staff.expiresIn'),
      },
    );
    const refreshToken = this.jwtService.sign(
      { id: staff._id, email: staff.email, role: staff.role },
      {
        secret: this.configService.get<string>('auth.jwt.refresh.secret'),
        expiresIn: this.configService.get<string>('auth.jwt.refresh.expiresIn'),
      },
    );

    staff.token = token;
    staff.refreshToken = refreshToken;
    return staff;
  }

  async findOneStaff(id: string) {
    const user = await lastValueFrom(
      this.staffClient.send(AUTH_MESSAGES.FIND_STAFF_BY_ID, id),
    );

    return user;
  }

  async getAllUsers() {
    const users = await lastValueFrom(
      this.userClient.send(AUTH_MESSAGES.GET_ALL_USERS, {}),
    );
    return users;
  }

  async findOne(id: string) {
    const user = await lastValueFrom(
      this.userClient.send(AUTH_MESSAGES.FIND_BY_ID, id),
    );
    return user;
  }

  async refreshAccessToken(refreshToken: string) {
    const payload = await this.jwtService.verify(refreshToken, {
      secret: this.configService.get<string>('auth.jwt.refresh.secret'),
    });

    const user = await lastValueFrom(
      this.userClient.send(AUTH_MESSAGES.FIND_BY_ID, payload.id),
    );
    if (!user) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const token = this.jwtService.sign(
      { id: user._id, email: user.email, role: user.role },
      {
        secret: this.configService.get<string>('auth.jwt.user.secret'),
        expiresIn: this.configService.get<string>('auth.jwt.user.expiresIn'),
      },
    );

    return token;
  }

  async refreshAccessTokenStaff(refreshToken: string) {
    const payload = await this.jwtService.verify(refreshToken, {
      secret: this.configService.get<string>('auth.jwt.refresh.secret'),
    });

    const user = await lastValueFrom(
      this.staffClient.send(AUTH_MESSAGES.FIND_STAFF_BY_ID, payload.id),
    );
    if (!user) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const token = this.jwtService.sign(
      { id: user._id, email: user.email, role: user.role },
      {
        secret: this.configService.get<string>('auth.jwt.staff.secret'),
        expiresIn: this.configService.get<string>('auth.jwt.staff.expiresIn'),
      },
    );

    return token;
  }
}
