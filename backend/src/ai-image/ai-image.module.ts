import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AIImageService } from './ai-image.service';
import { AIImageResolver } from './ai-image.resolver';
import { AIImageJob } from '../database/entities/ai-image-job.entity';
import { AuthModule } from '../auth/auth.module';
import { S3Module } from '../s3/s3.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([AIImageJob]),
    AuthModule,
    S3Module,
  ],
  providers: [AIImageService, AIImageResolver],
  exports: [AIImageService],
})
export class AIImageModule {}
