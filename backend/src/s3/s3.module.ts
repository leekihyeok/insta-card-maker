import { Module } from '@nestjs/common';
import { LocalStorageService } from './s3.service';

@Module({
  providers: [LocalStorageService, { provide: 'S3Service', useClass: LocalStorageService }],
  exports: [LocalStorageService, 'S3Service'],
})
export class S3Module {}
