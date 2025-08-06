import { registerAs } from '@nestjs/config';
import { APP_ENVIRONMENT } from 'constants/app.const';

export default registerAs(
  'staff-database',
  (): Record<string, any> => ({
    uri: process.env.STAFF_DB ?? 'mongodb://localhost:27017',
    debug: process.env.NODE_ENV !== APP_ENVIRONMENT.PRODUCTION,
    timeoutOptions: {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 10000,
      heartbeatFrequencyMS: 30000,
    },
  }),
);
