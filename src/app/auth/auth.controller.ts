import { Body, Get, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SwaggerAuthController } from 'src/common/swagger/decorators/swagger.decorator';
import { Serialize } from 'src/common/interceptors/serialize.interceptor';
import { User } from '../user/entities/user.entity';
import { Public } from 'src/decorators/public.decorator';
import { SignUpDto } from './dtos/auth.dto';
import { SwaggerSignUpDoc } from './docs/auth.doc';

@SwaggerAuthController('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  @Post('/signup')
  @Serialize(User)
  @Public()
  @SwaggerSignUpDoc()
  async signup(@Body() signupDto: SignUpDto) {
    return this.authService.signup(signupDto);
  }
}
