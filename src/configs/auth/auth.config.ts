import { registerAs } from '@nestjs/config';

export default registerAs(
  'auth',
  (): Record<string, any> => ({
    jwt: {
      user: { secret: process.env.USER_JWT_SECRET },
      staff: { secret: process.env.STAFF_JWT_SECRET },
      access: {
        secret: process.env.ACCESS_JWT_SECRET,
        expiresIn: process.env.ACCESS_JWT_EXPIRES_IN,
      },
    },
  }),
);
