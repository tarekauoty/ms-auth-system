import { registerAs } from '@nestjs/config';

export default registerAs(
  'app',
  (): Record<string, any> => ({
    urlVersion: {
      prefix: process.env.API_PREFIX ?? 'v',
      version: process.env.API_VERSION ?? '1',
    },
    port: process.env.APP_PORT ?? 5050,
  }),
);
