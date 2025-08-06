import { Transport } from '@nestjs/microservices';

export const rabbitMqConfig = {
  transport: Transport.RMQ,
  options: {
    urls: ['amqp://admin:admin@rabbitmq:5672'],
    queue: 'app_queue',
    queueOptions: {
      durable: false,
    },
  },
};
