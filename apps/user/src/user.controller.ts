import { MessagePattern, Payload } from '@nestjs/microservices';
import { UserService } from './user.service';
import { AUTH_MESSAGES } from 'apps/auth/src/constants/auth.constants';
import { Controller, Get } from '@nestjs/common';
import { SignUpDto } from 'apps/auth/src/dtos/auth.dto';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @MessagePattern(AUTH_MESSAGES.FIND_BY_EMAIL)
  createUser(@Payload() email: string) {
    return this.userService.findByEmail(email);
  }

  @MessagePattern(AUTH_MESSAGES.GET_ALL_USERS)
  getAllUsers() {
    return this.userService.getAllUsers();
  }

  @MessagePattern(AUTH_MESSAGES.CREATE_USER)
  signup(@Payload() signUpDto: SignUpDto) {
    return this.userService.createUser(signUpDto);
  }

  @MessagePattern(AUTH_MESSAGES.FIND_BY_ID)
  findById(@Payload() id: string) {
    return this.userService.findOne(id);
  }
}
