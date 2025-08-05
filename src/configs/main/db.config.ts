import { registerAs } from '@nestjs/config';
import { APP_ENVIRONMENT } from 'src/consts/app.const';

export default registerAs(
  'main-database',
  (): Record<string, any> => ({
    uri: process.env.APP_DB ?? 'mongodb://localhost:27017',
    debug: process.env.NODE_ENV !== APP_ENVIRONMENT.PRODUCTION,
    timeoutOptions: {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 10000,
      heartbeatFrequencyMS: 30000,
    },
  }),
);
