import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { StaffPayload } from 'apps/types/strat.types';
import { Strategies } from 'constants/enum.const';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthService } from '../auth.service';

@Injectable()
export class JwtStaffStrategy extends PassportStrategy(
  Strategy,
  Strategies.Staff,
) {
  constructor(
    private authService: AuthService,
    private configService: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get('auth.jwt.staff.secret'),
    });
  }

  async validate(payload: StaffPayload) {
    console.log('payload', payload);
    const staff = await this.authService.findOneStaff(payload.id);
    if (!staff) throw new ForbiddenException('Invalid Token');

    staff.strategy = Strategies.Staff;
    return staff;
  }
}
