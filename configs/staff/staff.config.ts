import { registerAs } from '@nestjs/config';

export default registerAs('staff', (): Record<string, any> => ({}));
