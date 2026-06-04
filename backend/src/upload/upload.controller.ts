import {
  Controller,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  Req,
  BadRequestException,
  Query,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '@nestjs/passport';
import { UploadService } from './upload.service';

@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post('image')
  @UseGuards(AuthGuard('jwt'))
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 10 * 1024 * 1024 } }))
  async uploadImage(
    @UploadedFile() file: Express.Multer.File,
    @Req() req: any,
    @Query('folder') folder: 'uploads' | 'backgrounds' | 'elements' | 'thumbnails' = 'uploads',
  ) {
    if (!file) {
      throw new BadRequestException('파일이 없습니다.');
    }

    const result = await this.uploadService.onUploadImage(
      file.buffer,
      file.originalname,
      file.mimetype,
      req.user.id,
      folder,
    );

    if (!result.success) {
      throw new BadRequestException(result.message);
    }

    return { url: result.url, key: result.key };
  }
}
