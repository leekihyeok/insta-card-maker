import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { AIImageJob, AIImageJobStatus, AIImageStyle } from '../database/entities/ai-image-job.entity';
import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { BaseOutput } from '../common/dto/base-output.dto';

@InputType()
export class OnGenerateAIImageInput {
  @Field()
  promptKo: string;

  @Field(() => AIImageStyle, { defaultValue: AIImageStyle.REALISTIC })
  style: AIImageStyle = AIImageStyle.REALISTIC;

  @Field({ nullable: true })
  slideId?: string;
}

@ObjectType()
export class OnGenerateAIImageOutput extends BaseOutput {
  @Field(() => AIImageJob, { nullable: true })
  job?: AIImageJob;
}

@Injectable()
export class AIImageService {
  private readonly logger = new Logger(AIImageService.name);

  constructor(
    @InjectRepository(AIImageJob)
    private readonly jobRepo: Repository<AIImageJob>,
  ) {}

  async onGenerateAIImage(input: OnGenerateAIImageInput, userId: string): Promise<OnGenerateAIImageOutput> {
    try {
      const jobEntity = this.jobRepo.create({
        promptKo: input.promptKo,
        promptEn: input.promptKo,
        style: input.style,
        status: AIImageJobStatus.PENDING,
        userId,
      });
      await this.jobRepo.save(jobEntity);

      // 백그라운드 처리 (fire-and-forget)
      this.processJob(jobEntity.id, input.promptKo, input.style).catch((e) =>
        this.logger.error('[onGenerateAIImage] background job failed', e),
      );

      return { success: true, job: jobEntity };
    } catch (error) {
      this.logger.error('[onGenerateAIImage] error', error);
      return { success: false, message: 'AI 이미지 생성 요청 중 오류가 발생했습니다.', errorCode: 'AI_GENERATE_ERROR' };
    }
  }

  private async processJob(jobId: string, prompt: string, style: string): Promise<void> {
    try {
      await this.jobRepo.update(jobId, { status: AIImageJobStatus.PROCESSING });

      // ── 개발 환경: 외부 이미지 URL을 바로 resultUrl로 저장 ──────────────
      // 실서비스: OpenAI DALL-E 3 / Stability AI 등으로 교체
      const resultUrl = this.buildPlaceholderUrl(prompt, style);

      // 약간의 지연으로 "생성 중" 상태를 자연스럽게 보여줌
      await new Promise((resolve) => setTimeout(resolve, 1500));

      await this.jobRepo.update(jobId, {
        status: AIImageJobStatus.COMPLETED,
        resultUrl,
      });

      this.logger.log(`[processJob] completed jobId=${jobId} url=${resultUrl}`);
    } catch (error) {
      this.logger.error(`[processJob] failed jobId=${jobId}`, error);
      await this.jobRepo.update(jobId, {
        status: AIImageJobStatus.FAILED,
        errorMessage: error instanceof Error ? error.message : '알 수 없는 오류',
      });
    }
  }

  private buildPlaceholderUrl(prompt: string, style: string): string {
    // 스타일별 색상 팔레트
    const palette: Record<string, { bg: string; text: string }> = {
      REALISTIC:     { bg: '4a5568', text: 'ffffff' },
      ILLUSTRATION:  { bg: '6b46c1', text: 'ffffff' },
      MINIMAL:       { bg: 'f7fafc', text: '2d3748' },
      INSTAGRAM:     { bg: 'e91e63', text: 'ffffff' },
      WATERCOLOR:    { bg: '4fc3f7', text: 'ffffff' },
      VINTAGE:       { bg: '8d6e63', text: 'ffffff' },
    };
    const { bg, text } = palette[style] ?? { bg: '718096', text: 'ffffff' };
    const label = encodeURIComponent(prompt.slice(0, 30));

    // placehold.co: 신뢰성 높은 placeholder 서비스
    return `https://placehold.co/1080x1350/${bg}/${text}?text=${label}&font=noto-sans`;
  }

  async onGetAIImageJob(jobId: string, userId: string): Promise<{ success: boolean; job?: AIImageJob; message?: string }> {
    try {
      const job = await this.jobRepo.findOne({ where: { id: jobId, userId } });
      if (!job) return { success: false, message: '작업을 찾을 수 없습니다.' };
      return { success: true, job };
    } catch (error) {
      this.logger.error('[onGetAIImageJob] error', error);
      return { success: false, message: '작업 조회 중 오류가 발생했습니다.' };
    }
  }

  async onGetAIImageJobs(userId: string): Promise<{ success: boolean; jobs?: AIImageJob[] }> {
    try {
      const jobs = await this.jobRepo.find({
        where: { userId },
        order: { createdAt: 'DESC' },
        take: 20,
      });
      return { success: true, jobs };
    } catch (error) {
      this.logger.error('[onGetAIImageJobs] error', error);
      return { success: false };
    }
  }
}
