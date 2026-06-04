import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';
import { Readable } from 'stream';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class LocalStorageService {
  private readonly logger = new Logger(LocalStorageService.name);

  constructor(private readonly configService: ConfigService) {
    cloudinary.config({
      cloud_name: configService.get('CLOUDINARY_CLOUD_NAME'),
      api_key:    configService.get('CLOUDINARY_API_KEY'),
      api_secret: configService.get('CLOUDINARY_API_SECRET'),
    });
  }

  async uploadFile(
    buffer: Buffer,
    _originalName: string,
    _mimeType: string,
    folder: string = 'uploads',
  ): Promise<{ url: string; key: string }> {
    const publicId = `${folder}/${uuidv4()}`;

    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { public_id: publicId, resource_type: 'image' },
        (error, result) => {
          if (error || !result) return reject(error);
          this.logger.log(`[Cloudinary] uploaded public_id=${result.public_id}`);
          resolve({ url: result.secure_url, key: result.public_id });
        },
      );
      Readable.from(buffer).pipe(stream);
    });
  }

  async deleteFile(key: string): Promise<void> {
    await cloudinary.uploader.destroy(key);
    this.logger.log(`[Cloudinary] deleted key=${key}`);
  }

  async uploadBase64(
    base64: string,
    folder: string = 'exports',
    ext: string = 'png',
  ): Promise<{ url: string; key: string }> {
    const buffer = Buffer.from(base64.replace(/^data:image\/\w+;base64,/, ''), 'base64');
    return this.uploadFile(buffer, `image.${ext}`, `image/${ext}`, folder);
  }
}

export { LocalStorageService as S3Service };
