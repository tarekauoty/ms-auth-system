import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { StaffModule } from './staff.module';

async function bootstrap() {
  const app = await NestFactory.create(StaffModule);

  const rmqService = await app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.RMQ,
    options: {
      urls: ['amqp://admin:admin@rabbitmq:5672'],
      queue: 'staff_queue',
      queueOptions: { durable: false },
    },
  });

  await app
    .startAllMicroservices()
    .then(() => console.log('Microservice is listening'));
}
bootstrap();
