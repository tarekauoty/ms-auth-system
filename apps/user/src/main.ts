import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { UserModule } from './user.module';

async function bootstrap() {
  const app = await NestFactory.create(UserModule);

  const rmqService = app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.RMQ,
    options: {
      urls: ['amqp://admin:admin@rabbitmq:5672'],
      queue: 'user_queue',
      queueOptions: { durable: false },
    },
  });

  await app
    .startAllMicroservices()
    .then(() => console.log('Microservice is listening'));
}
bootstrap();
//
