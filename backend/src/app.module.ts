import { join } from 'path';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';

import { AuthModule } from './auth/auth.module';
import { CardNewsModule } from './card-news/card-news.module';
import { CardSlideModule } from './card-slide/card-slide.module';
import { UploadModule } from './upload/upload.module';
import { S3Module } from './s3/s3.module';

import { User } from './database/entities/user.entity';
import { CardNews } from './database/entities/card-news.entity';
import { CardSlide } from './database/entities/card-slide.entity';
import { CardElement } from './database/entities/card-element.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 3306),
        username: config.get('DB_USERNAME', 'root'),
        password: config.get('DB_PASSWORD', 'password'),
        database: config.get('DB_DATABASE', 'instagram_maker'),
        entities: [User, CardNews, CardSlide, CardElement],
        synchronize: config.get('NODE_ENV') !== 'production',
        logging: config.get('NODE_ENV') === 'development',
        charset: 'utf8mb4',
      }),
    }),

    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      playground: true,
      context: ({ req, res }: { req: any; res: any }) => ({ req, res }),
    }),

    AuthModule,
    CardNewsModule,
    CardSlideModule,
    UploadModule,
    S3Module,
  ],
})
export class AppModule {}
