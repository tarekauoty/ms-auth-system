import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as config from '../swagger-config.json';
import { INestApplication, Logger } from '@nestjs/common';
import { SwaggerThemes } from './swagger-themes';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const basicAuth = require('express-basic-auth');

export default async function (app: INestApplication) {
  const logger = new Logger();
  const documentBuild = new DocumentBuilder()
    .setTitle(config.swagger.title)
    .setDescription(
      `${config.swagger.description}
      \nSwagger JSON: ${config.swagger.docsRoute}/json
      \nSwagger YAML: ${config.swagger.docsRoute}/yaml`,
    )
    .setVersion(config.swagger.version)
    .addServer('/')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, documentBuild, {
    deepScanRoutes: true,
    autoTagControllers: false,
  });

  if (config.swagger.auth.enabled) {
    app.use(
      config.swagger.docsRoute,
      basicAuth({
        challenge: true,
        users: {
          ...config.swagger.auth.accounts,
        },
        authorizeAsync: false,
        unauthorizedResponse: 'Unauthorized',
      }),
    );
  }
  SwaggerModule.setup(config.swagger.docsRoute, app, document, {
    jsonDocumentUrl: `${config.swagger.docsRoute}/json`,
    yamlDocumentUrl: `${config.swagger.docsRoute}/yaml`,
    explorer: false,
    customSiteTitle: config.swagger.browserMetadata.title,
    customCss: SwaggerThemes.DarkThemeV2(),
    swaggerOptions: {
      cache: false,
      docExpansion: 'none',
      persistAuthorization: true,
      displayOperationId: true,
      // operationsSorter: 'method',
      tagsSorter: function (a, b) {
        const numberA = a.match(/\d+/)[0] ?? '0';
        const numberB = b.match(/\d+/)[0] ?? '0';

        return parseInt(numberA) - parseInt(numberB);
      },
      tryItOutEnabled: true,
      filter: true,

      deepLinking: true,
    },
  });

  logger.log(`==========================================================`);
  logger.log(
    `Docs will serve on ${config.swagger.docsRoute}`,
    'NestApplication',
  );
  logger.log(`==========================================================`);
}
