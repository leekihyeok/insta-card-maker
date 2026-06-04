import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { CardSlide, BackgroundType } from '../database/entities/card-slide.entity';
import { CardNews } from '../database/entities/card-news.entity';
import { OnCreateCardSlideInput, OnCreateCardSlideOutput } from './dto/on-create-card-slide.dto';
import { OnUpdateCardSlideInput, OnUpdateCardSlideOutput } from './dto/on-update-card-slide.dto';
import { BaseOutput } from '../common/dto/base-output.dto';

@Injectable()
export class CardSlideService {
  private readonly logger = new Logger(CardSlideService.name);

  constructor(
    @InjectRepository(CardSlide)
    private readonly slideRepo: Repository<CardSlide>,
    @InjectRepository(CardNews)
    private readonly cardNewsRepo: Repository<CardNews>,
  ) {}

  async onCreateCardSlide(input: OnCreateCardSlideInput, userId: string): Promise<OnCreateCardSlideOutput> {
    try {
      const cardNews = await this.cardNewsRepo.findOne({ where: { id: input.cardNewsId, creatorId: userId, deletedAt: IsNull() } });
      if (!cardNews) {
        return { success: false, message: '카드뉴스를 찾을 수 없습니다.', errorCode: 'NOT_FOUND' };
      }

      const count = await this.slideRepo.count({ where: { cardNewsId: input.cardNewsId, deletedAt: IsNull() } });
      const slide = this.slideRepo.create({
        cardNewsId: input.cardNewsId,
        orderIndex: input.orderIndex ?? count,
        bgType: input.bgType ?? BackgroundType.SOLID,
        bgColor: input.bgColor ?? '#ffffff',
        canvasWidth: input.canvasWidth ?? 1080,
        canvasHeight: input.canvasHeight ?? 1350,
      });

      await this.slideRepo.save(slide);
      this.logger.log(`[onCreateCardSlide] id=${slide.id} cardNewsId=${input.cardNewsId}`);
      return { success: true, cardSlide: slide };
    } catch (error) {
      this.logger.error('[onCreateCardSlide] error', error);
      return { success: false, message: '슬라이드 생성 중 오류가 발생했습니다.', errorCode: 'CREATE_ERROR' };
    }
  }

  async onGetSlidesByCardNewsId(cardNewsId: string, userId: string): Promise<{ success: boolean; slides?: CardSlide[]; message?: string }> {
    try {
      const cardNews = await this.cardNewsRepo.findOne({ where: { id: cardNewsId, creatorId: userId } });
      if (!cardNews) {
        return { success: false, message: '접근 권한이 없습니다.' };
      }

      const slides = await this.slideRepo.find({
        where: { cardNewsId, deletedAt: IsNull() },
        relations: { elements: true },
        order: { orderIndex: 'ASC' },
      });
      return { success: true, slides };
    } catch (error) {
      this.logger.error('[onGetSlidesByCardNewsId] error', error);
      return { success: false, message: '슬라이드 조회 중 오류가 발생했습니다.' };
    }
  }

  async onUpdateCardSlide(input: OnUpdateCardSlideInput, userId: string): Promise<OnUpdateCardSlideOutput> {
    try {
      const slide = await this.slideRepo.findOne({ where: { id: input.id, deletedAt: IsNull() }, relations: { cardNews: true } });
      if (!slide || slide.cardNews?.creatorId !== userId) {
        return { success: false, message: '슬라이드를 찾을 수 없거나 권한이 없습니다.', errorCode: 'NOT_FOUND' };
      }

      Object.assign(slide, input);
      await this.slideRepo.save(slide);
      return { success: true, cardSlide: slide };
    } catch (error) {
      this.logger.error('[onUpdateCardSlide] error', error);
      return { success: false, message: '슬라이드 수정 중 오류가 발생했습니다.', errorCode: 'UPDATE_ERROR' };
    }
  }

  async onDeleteCardSlide(id: string, userId: string): Promise<BaseOutput> {
    try {
      const slide = await this.slideRepo.findOne({ where: { id, deletedAt: IsNull() }, relations: { cardNews: true } });
      if (!slide || slide.cardNews?.creatorId !== userId) {
        return { success: false, message: '슬라이드를 찾을 수 없거나 권한이 없습니다.' };
      }

      await this.slideRepo.softDelete({ id });
      await this.reorderSlides(slide.cardNewsId!);
      return { success: true };
    } catch (error) {
      this.logger.error('[onDeleteCardSlide] error', error);
      return { success: false, message: '슬라이드 삭제 중 오류가 발생했습니다.' };
    }
  }

  async onReorderSlides(cardNewsId: string, slideIds: string[], userId: string): Promise<BaseOutput> {
    try {
      const cardNews = await this.cardNewsRepo.findOne({ where: { id: cardNewsId, creatorId: userId } });
      if (!cardNews) {
        return { success: false, message: '접근 권한이 없습니다.' };
      }

      const updates = slideIds.map((slideId, index) =>
        this.slideRepo.update({ id: slideId }, { orderIndex: index }),
      );
      await Promise.all(updates);
      return { success: true };
    } catch (error) {
      this.logger.error('[onReorderSlides] error', error);
      return { success: false, message: '순서 변경 중 오류가 발생했습니다.' };
    }
  }

  private async reorderSlides(cardNewsId: string): Promise<void> {
    const slides = await this.slideRepo.find({
      where: { cardNewsId, deletedAt: IsNull() },
      order: { orderIndex: 'ASC' },
    });
    await Promise.all(slides.map((s, i) => this.slideRepo.update(s.id, { orderIndex: i })));
  }

  async onSaveCanvasJson(slideId: string, canvasJson: string, userId: string): Promise<OnUpdateCardSlideOutput> {
    return this.onUpdateCardSlide({ id: slideId, canvasJson }, userId);
  }
}
