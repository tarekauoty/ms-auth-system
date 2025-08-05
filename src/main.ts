import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import {
  INestApplication,
  Logger,
  ValidationPipe,
  VersioningType,
} from '@nestjs/common';
import * as express from 'express';
import * as morgan from 'morgan';
import * as responseTime from 'response-time';
import swaggerInit from './swagger';
import * as cookieParser from 'cookie-parser';
import * as requestIp from 'request-ip';
import helmet from 'helmet';
import { ConfigService } from '@nestjs/config';
import { useContainer } from 'class-validator';
import { APP_ENVIRONMENT } from './consts/app.const';
const logger = new Logger('Bootstrap');

async function DEV_MODE(app: NestExpressApplication) {
  logger.verbose('The server is now running on development mode');
  app.use(responseTime());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.enableCors({ origin: true, credentials: true });

  morgan.token('data', (req, res, type) => {
    if (type === 'web') {
      return req.headers['user-agent'] || '-';
    }
    return '-';
  });

  app.use(morgan(':method :url :status :response-time ms - :data[web]'));
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));

  await swaggerInit(app);
}

async function PRODUCTION_MODE(app: INestApplication, config: any) {
  logger.verbose('Server is running in production mode');

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '200mb' }));
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
    }),
  );

  config.cors.enabled
    ? app.enableCors({
        origin: function (origin, callback) {
          if (!origin || config.cors.origins.indexOf(origin) !== -1) {
            callback(null, origin);
          } else callback(new Error('Not allowed by CORS'));
        },

        credentials: true,
      })
    : app.enableCors({ origin: true, credentials: true });

  morgan.token('data', (req, res, type) => {
    if (type === 'web') {
      return req.headers['user-agent'] || '-';
    }
    return '-';
  });

  app.use(
    morgan(':method :url :status :response-time ms - :date[web]', {
      skip: function (req, res) {
        return res.statusCode < 500;
      },
    }),
  );
}
async function bootstrap() {
  const app: NestExpressApplication = await NestFactory.create(AppModule);
  app.use(helmet());
  app.use(requestIp.mw());
  app.use(cookieParser());
  app.set('trust proxy', 1);
  const configService = app.get(ConfigService);
  const appConfig = configService.get('app');
  process.env.NODE_ENV = appConfig.env;
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: appConfig.urlVersion.version,
    prefix: appConfig.urlVersion.prefix,
  });

  useContainer(app.select(AppModule), { fallbackOnErrors: true });

  process.env.NODE_ENV == APP_ENVIRONMENT.PRODUCTION
    ? await PRODUCTION_MODE(app, appConfig)
    : await DEV_MODE(app);

  logger.verbose('Running on port: ' + appConfig.port);
  await app.listen(appConfig.port);
}
bootstrap();
