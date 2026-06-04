import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CardSlideService } from './card-slide.service';
import { CardSlideResolver } from './card-slide.resolver';
import { CardSlide } from '../database/entities/card-slide.entity';
import { CardNews } from '../database/entities/card-news.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([CardSlide, CardNews]), AuthModule],
  providers: [CardSlideService, CardSlideResolver],
  exports: [CardSlideService],
})
export class CardSlideModule {}
