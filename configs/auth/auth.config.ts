import { registerAs } from '@nestjs/config';

export default registerAs(
  'auth',
  (): Record<string, any> => ({
    jwt: {
      user: {
        secret: process.env.USER_JWT_SECRET,
        expiresIn: process.env.USER_JWT_EXPIRES_IN ?? '1d',
      },
      staff: {
        secret: process.env.STAFF_JWT_SECRET,
        expiresIn: process.env.STAFF_JWT_EXPIRES_IN ?? '5d',
      },
      refresh: {
        secret: process.env.REFRESH_JWT_SECRET,
        expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN ?? '5d',
      },
    },
  }),
);
