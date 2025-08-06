import configs from '@configs/staff';
import { Module } from '@nestjs/common';
import { StaffService } from './staff.service';
import { StaffController } from './staff.controller';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { Staff, StaffSchema } from './entities/staff.entity';
import { ClientsModule, Transport } from '@nestjs/microservices';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: configs,
      isGlobal: true,
      cache: true,
      envFilePath: [`env.${process.env.NODE_ENV}`, '.env'],
      expandVariables: false,
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        const uri = configService.get<string>('staff-database.uri');
        console.log('Connecting to MongoDB with URI:', uri);
        if (!uri) {
          throw new Error('Database uri is not defined');
        }
        return { uri };
      },
      inject: [ConfigService],
    }),
    MongooseModule.forFeature([{ name: Staff.name, schema: StaffSchema }]),
    ClientsModule.register([
      {
        name: 'USER_QUEUE',
        transport: Transport.RMQ,
        options: {
          urls: ['amqp://admin:admin@rabbitmq:5672'],
          queue: 'user_queue',
          queueOptions: { durable: false },
        },
      },
    ]),
  ],
  controllers: [StaffController],
  providers: [
    StaffService,
    {
      provide: 'USER_SERVICE',
      useExisting: 'USER_QUEUE',
    },
  ],
})
export class StaffModule {}
