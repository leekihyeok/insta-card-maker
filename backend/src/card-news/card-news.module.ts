import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CardNewsService } from './card-news.service';
import { CardNewsResolver } from './card-news.resolver';
import { CardNews } from '../database/entities/card-news.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([CardNews]), AuthModule],
  providers: [CardNewsService, CardNewsResolver],
  exports: [CardNewsService],
})
export class CardNewsModule {}
