import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import axios from 'axios';
import { UserAuth, UserAuthModel } from './entities/user.auth.entity';
import { ChangePasswordDto, LoginDto, SignUpDto } from './dtos/auth.dto';
import { UserDocument } from '../user/entities/user.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(UserAuth.name) private userAuthModel: UserAuthModel,
    public jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async signup(signupDto: SignUpDto) {
    const accessToken = this.jwtService.sign(
      { type: 'ACCESS', email: signupDto.email },
      {
        secret: this.configService.get('auth.jwt.access.secret'),
        expiresIn: this.configService.get('auth.jwt.access.expiresIn'),
      },
    );
    try {
      const userExists = await axios.get(
        `http://localhost:5050/user?email=${signupDto.email}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );
      if (userExists) throw new Error('User already exists');
    } catch (err) {
      throw new Error('Error checking user existence: ' + err.message);
    }

    try {
      const response = await axios.post(
        'http://localhost:5050/user',
        {
          firstName: signupDto.firstName,
          lastName: signupDto.lastName,
          email: signupDto.email,
          username: signupDto.username,
        },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      const token = this.jwtService.sign(
        { id: response.data._id },
        {
          secret: this.configService.get('auth.jwt.user.secret'),
          expiresIn: this.configService.get('auth.jwt.user.expiresIn'),
        },
      );

      const refreshToken = this.jwtService.sign(
        { id: response.data._id },
        {
          secret: this.configService.get('auth.jwt.refresh.secret'),
          expiresIn: this.configService.get('auth.jwt.refresh.expiresIn'),
        },
      );

      const user = await this.userAuthModel.create({
        userId: response.data._id,
        password: signupDto.password,
      });

      user.token = token;
      user.refreshToken = refreshToken;

      return {
        message: 'User created successfully',
        user: response.data,
        token: token,
      };
    } catch (err) {
      throw new Error('Error creating user: ' + err.message);
    }
  }

  async login(loginDto: LoginDto) {
    const accessToken = this.jwtService.sign(
      { type: 'ACCESS', email: loginDto.email },
      {
        secret: this.configService.get('auth.jwt.access.secret'),
        expiresIn: this.configService.get('auth.jwt.access.expiresIn'),
      },
    );

    try {
      const userExists = await axios.get(
        `http://localhost:5050/users?email=${loginDto.email}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );
      if (!userExists) throw new Error('email or password is incorrect');

      const user = await this.userAuthModel.findOne({
        userId: userExists.data._id,
      });

      const isPasswordMatch = await user.passwordCheck(loginDto.password);

      if (!isPasswordMatch) throw new Error('email or password is incorrect');

      const token = this.jwtService.sign(
        { id: user.userId },
        {
          secret: this.configService.get('auth.jwt.user.secret'),
          expiresIn: this.configService.get('auth.jwt.user.expiresIn'),
        },
      );

      const refreshToken = this.jwtService.sign(
        { id: user.userId },
        {
          secret: this.configService.get('auth.jwt.refresh.secret'),
          expiresIn: this.configService.get('auth.jwt.refresh.expiresIn'),
        },
      );

      user.token = token;
      user.refreshToken = refreshToken;

      return {
        ...userExists.data,
        token: token,
      };
    } catch (err) {
      throw new Error('Error checking user existence: ' + err.message);
    }
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get('auth.jwt.refresh.secret'),
      });

      const user = await this.userAuthModel.findOne({ userId: payload.id });

      if (!user) throw new Error('invalid refresh token');

      const newToken = this.jwtService.sign(
        { id: user.userId, role: 'user' },
        {
          secret: this.configService.get('auth.jwt.user.secret'),
          expiresIn: this.configService.get('auth.jwt.user.expiresIn'),
        },
      );

      user.token = newToken;

      return user;
    } catch (err) {
      throw new Error('Invalid refresh token');
    }
  }

  async changePassword(
    user: UserDocument,
    changePasswordDto: ChangePasswordDto,
  ) {
    const userAuth = await this.userAuthModel.findOne({ userId: user._id });

    if (!userAuth) {
      throw new Error('User not found');
    }

    const isPasswordMatch = await userAuth.passwordCheck(
      changePasswordDto.currentPassword,
    );

    if (!isPasswordMatch) {
      throw new Error('current password is incorrect');
    }

    userAuth.password = changePasswordDto.newPassword;
    await userAuth.save();

    return { message: 'Password changed successfully' };
  }
}
