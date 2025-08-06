import { Inject, Injectable } from '@nestjs/common';
import { Staff, StaffModel } from './entities/staff.entity';
import { InjectModel } from '@nestjs/mongoose';
import { ClientProxy } from '@nestjs/microservices';
import { AUTH_MESSAGES } from 'apps/auth/src/constants/auth.constants';
import { SignUpDto } from 'apps/auth/src/dtos/auth.dto';

@Injectable()
export class StaffService {
  constructor(
    @Inject('USER_SERVICE') private readonly userClient: ClientProxy,
    @InjectModel(Staff.name) private staffModel: StaffModel,
  ) {
    console.log('StaffService initialized!');
  }

  findOne(id: string) {
    return this.staffModel.findById(id);
  }

  findByEmail(email: string) {
    return this.staffModel.findOne({ email });
  }

  getAllUsers() {
    return this.userClient.send(AUTH_MESSAGES.GET_ALL_USERS, {});
  }

  createStaff(signUpDto: SignUpDto) {
    return this.staffModel.create(signUpDto);
  }
}
