import configs from '@configs/auth';
process.env.APP_NAME = 'auth';
import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { JwtUserStrategy } from './strategies/user.strategy';
import { JwtStaffStrategy } from './strategies/staff.strategy';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'USER_SERVICE',
        transport: Transport.RMQ,
        options: {
          urls: ['amqp://admin:admin@rabbitmq:5672'],
          queue: 'user_queue',
          queueOptions: { durable: false },
        },
      },
    ]),
    ClientsModule.register([
      {
        name: 'STAFF_SERVICE',
        transport: Transport.RMQ,
        options: {
          urls: ['amqp://admin:admin@rabbitmq:5672'],
          queue: 'staff_queue',
          queueOptions: { durable: false },
        },
      },
    ]),
    ConfigModule.forRoot({
      load: configs,
      isGlobal: true,
      cache: true,
      envFilePath: ['.env'],
      expandVariables: false,
    }),
    JwtModule.register({}),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStaffStrategy, JwtUserStrategy],
})
export class AuthModule {}
