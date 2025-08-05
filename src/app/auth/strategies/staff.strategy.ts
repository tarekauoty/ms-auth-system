import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Strategies } from 'src/consts/enum.const';
import { StaffPayload } from 'src/app/types/strat.types';
import { ConfigService } from '@nestjs/config';
import { StaffService } from 'src/app/staff/staff.service';

@Injectable()
export class JwtStaffStrategy extends PassportStrategy(
  Strategy,
  Strategies.Staff,
) {
  constructor(
    private staffService: StaffService,
    private configService: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get('auth.jwt.staff.secret'),
    });
  }

  async validate(payload: StaffPayload) {
    const staff = await this.staffService.findOne(payload.id);
    if (!staff) throw new UnauthorizedException('Invalid Token');

    staff.strategy = Strategies.Staff;
    return staff;
  }
}
