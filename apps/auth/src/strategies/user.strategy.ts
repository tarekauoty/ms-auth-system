import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { Strategies } from 'constants/enum.const';
import { UserService } from 'apps/user/src/user.service';
import { UserPayload } from 'apps/types/strat.types';
import { AuthService } from '../auth.service';

@Injectable()
export class JwtUserStrategy extends PassportStrategy(
  Strategy,
  Strategies.User,
) {
  constructor(
    private authService: AuthService,
    private configService: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get('auth.jwt.user.secret'),
    });
  }

  async validate(payload: UserPayload) {
    const user = await this.authService.findOne(payload.id);

    if (!user) throw new UnauthorizedException('Invalid Token');
    user.strategy = Strategies.User;
    return user;
  }
}
