import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Strategies } from 'src/consts/enum.const';
import { UserPayload } from 'src/app/types/strat.types';
import { ConfigService } from '@nestjs/config';
import { UserService } from 'src/app/user/user.service';

@Injectable()
export class JwtUserStrategy extends PassportStrategy(
  Strategy,
  Strategies.User,
) {
  constructor(
    private userService: UserService,
    private configService: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get('auth.jwt.user.secret'),
    });
  }

  async validate(payload: UserPayload) {
    const user = await this.userService.findOne(payload.id);

    if (!user) throw new UnauthorizedException('Invalid Token');
    user.strategy = Strategies.User;
    return user;
  }
}
