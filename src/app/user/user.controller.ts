import { Get, Query, Req } from '@nestjs/common';
import { UserService } from './user.service';
import { SwaggerAuthController } from 'src/common/swagger/decorators/swagger.decorator';
import { Public } from 'src/decorators/public.decorator';
import { Request } from 'express';
import { SwaggerUserExistsDoc } from './docs/user.docs';

@SwaggerAuthController('User')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('/')
  @Public()
  @SwaggerUserExistsDoc()
  userExists(@Query('email') email: string, @Req() req: Request) {
    const token = req.headers.authorization?.split(' ')[1];
    return this.userService.userExists(email, token);
  }
}
