import { Injectable, Logger } from '@nestjs/common';
import { LocalStorageService } from '../s3/s3.service';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

@Injectable()
export class UploadService {
  private readonly logger = new Logger(UploadService.name);

  constructor(private readonly storage: LocalStorageService) {}

  async onUploadImage(
    buffer: Buffer,
    originalName: string,
    mimeType: string,
    userId: string,
    folder: 'uploads' | 'backgrounds' | 'elements' | 'thumbnails' = 'uploads',
  ): Promise<{ success: boolean; url?: string; key?: string; message?: string }> {
    try {
      if (!ALLOWED_MIME_TYPES.includes(mimeType)) {
        return { success: false, message: `허용되지 않는 파일 형식입니다.` };
      }
      if (buffer.length > MAX_FILE_SIZE) {
        return { success: false, message: '파일 크기는 10MB를 초과할 수 없습니다.' };
      }

      const result = await this.storage.uploadFile(
        buffer,
        originalName,
        mimeType,
        `${folder}/${userId}`,
      );
      this.logger.log(`[onUploadImage] userId=${userId} key=${result.key}`);
      return { success: true, ...result };
    } catch (error) {
      this.logger.error(`[onUploadImage] error: ${JSON.stringify(error, Object.getOwnPropertyNames(error))}`);
      return { success: false, message: '이미지 업로드 중 오류가 발생했습니다.' };
    }
  }
}
