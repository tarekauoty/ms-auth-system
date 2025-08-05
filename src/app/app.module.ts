import { Module } from '@nestjs/common';
import configs from 'src/configs/main';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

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
        const uri = configService.get<string>('main-database.uri');
        if (!uri) {
          throw new Error('Database uri is not defined');
        }
        return { uri };
      },
      inject: [ConfigService],
    }),
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
