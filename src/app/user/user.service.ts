import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { User, UserModel } from './entities/user.entity';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private userModel: UserModel,
    private jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async findOne(id: string): Promise<User | null> {
    return this.userModel.findById(id);
  }

  async userExists(email: string, token: string) {
    const verifyToken = this.jwtService.verify(token, {
      secret: this.configService.get('auth.jwt.access.secret'),
    });
    if (!verifyToken || verifyToken.type !== 'ACCESS') {
      throw new Error('Invalid token');
    }
    const user = await this.userModel.findOne({ email });
    return { userExists: !!user };
  }
}
