import { Injectable } from '@nestjs/common';
import { Staff, StaffModel } from './entities/staff.entity';
import { InjectModel } from '@nestjs/mongoose';

@Injectable()
export class StaffService {
  constructor(@InjectModel(Staff.name) private staffModel: StaffModel) {}

  async findOne(id: string): Promise<Staff | null> {
    return this.staffModel.findById(id);
  }

  async userExists(email: string): Promise<boolean> {
    const staff = await this.staffModel.findOne({ email });
    return !!staff;
  }
}
