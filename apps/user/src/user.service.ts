import { Inject, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import { User, UserModel } from './entities/user.entity';
import { SignUpDto } from 'apps/auth/src/dtos/auth.dto';

@Injectable()
export class UserService {
  constructor(@InjectModel(User.name) private userModel: UserModel) {
    console.log('UserService initialized');
  }

  async findOne(id: string): Promise<User | null> {
    return this.userModel.findById(id);
  }

  findByEmail(email: string): Promise<User | null> {
    console.log('Finding user by email:', email);
    return this.userModel.findOne({ email });
  }

  createUser(signUpDto: SignUpDto) {
    return this.userModel.create(signUpDto);
  }

  getAllUsers() {
    return this.userModel.find();
  }
}
