import { Controller, Get } from '@nestjs/common';
import { StaffService } from './staff.service';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AUTH_MESSAGES } from 'apps/auth/src/constants/auth.constants';
import { SignUpDto } from 'apps/auth/src/dtos/auth.dto';

@Controller()
export class StaffController {
  constructor(private readonly staffService: StaffService) {}

  @MessagePattern(AUTH_MESSAGES.FIND_STAFF_BY_EMAIL)
  async findByEmail(@Payload() email: string) {
    return this.staffService.findByEmail(email);
  }

  @MessagePattern(AUTH_MESSAGES.FIND_STAFF_BY_ID)
  async findById(@Payload() id: string) {
    return this.staffService.findOne(id);
  }

  @MessagePattern(AUTH_MESSAGES.CREATE_STAFF)
  createStaff(@Payload() signUpDto: SignUpDto) {
    return this.staffService.createStaff(signUpDto);
  }
}
