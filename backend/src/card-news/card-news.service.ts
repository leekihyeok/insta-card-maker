import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, IsNull } from 'typeorm';
import { CardNews } from '../database/entities/card-news.entity';
import { User } from '../database/entities/user.entity';
import { OnCreateCardNewsInput, OnCreateCardNewsOutput } from './dto/on-create-card-news.dto';
import { OnGetCardNewsListInput, OnGetCardNewsListOutput, OnGetCardNewsOutput } from './dto/on-get-card-news.dto';
import { OnUpdateCardNewsInput, OnUpdateCardNewsOutput } from './dto/on-update-card-news.dto';
import { OnDeleteCardNewsInput, OnDeleteCardNewsOutput } from './dto/on-delete-card-news.dto';

@Injectable()
export class CardNewsService {
  private readonly logger = new Logger(CardNewsService.name);

  constructor(
    @InjectRepository(CardNews)
    private readonly cardNewsRepo: Repository<CardNews>,
  ) {}

  async onCreateCardNews(input: OnCreateCardNewsInput, user: User): Promise<OnCreateCardNewsOutput> {
    try {
      const cardNews = this.cardNewsRepo.create({
        ...input,
        creatorId: user.id,
      });
      await this.cardNewsRepo.save(cardNews);
      this.logger.log(`[onCreateCardNews] id=${cardNews.id} userId=${user.id}`);
      return { success: true, cardNews };
    } catch (error) {
      this.logger.error('[onCreateCardNews] error', error);
      return { success: false, message: '카드뉴스 생성 중 오류가 발생했습니다.', errorCode: 'CREATE_ERROR' };
    }
  }

  async onGetCardNews(id: string, userId?: string): Promise<OnGetCardNewsOutput> {
    try {
      const cardNews = await this.cardNewsRepo.findOne({
        where: { id, deletedAt: IsNull() },
        relations: { slides: { elements: true } },
        order: { slides: { orderIndex: 'ASC' } },
      });
      if (!cardNews) {
        return { success: false, message: '카드뉴스를 찾을 수 없습니다.', errorCode: 'NOT_FOUND' };
      }
      if (!cardNews.isPublic && cardNews.creatorId !== userId) {
        return { success: false, message: '접근 권한이 없습니다.', errorCode: 'FORBIDDEN' };
      }
      return { success: true, cardNews };
    } catch (error) {
      this.logger.error('[onGetCardNews] error', error);
      return { success: false, message: '카드뉴스 조회 중 오류가 발생했습니다.', errorCode: 'GET_ERROR' };
    }
  }

  async onGetCardNewsList(input: OnGetCardNewsListInput, userId: string): Promise<OnGetCardNewsListOutput> {
    try {
      const { page, limit, status, search, isTemplate } = input;
      const skip = (page - 1) * limit;

      const where: any = {
        creatorId: userId,
        deletedAt: IsNull(),
      };
      if (status) where.status = status;
      if (isTemplate !== undefined) where.isTemplate = isTemplate;
      if (search) where.title = Like(`%${search}%`);

      const [cardNewsList, total] = await this.cardNewsRepo.findAndCount({
        where,
        order: { createdAt: 'DESC' },
        skip,
        take: limit,
      });

      return {
        success: true,
        cardNewsList,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (error) {
      this.logger.error('[onGetCardNewsList] error', error);
      return { success: false, message: '목록 조회 중 오류가 발생했습니다.', errorCode: 'LIST_ERROR' };
    }
  }

  async onUpdateCardNews(input: OnUpdateCardNewsInput, userId: string): Promise<OnUpdateCardNewsOutput> {
    try {
      const cardNews = await this.cardNewsRepo.findOne({ where: { id: input.id, creatorId: userId, deletedAt: IsNull() } });
      if (!cardNews) {
        return { success: false, message: '카드뉴스를 찾을 수 없거나 권한이 없습니다.', errorCode: 'NOT_FOUND' };
      }

      Object.assign(cardNews, input);
      await this.cardNewsRepo.save(cardNews);
      this.logger.log(`[onUpdateCardNews] id=${cardNews.id}`);
      return { success: true, cardNews };
    } catch (error) {
      this.logger.error('[onUpdateCardNews] error', error);
      return { success: false, message: '카드뉴스 수정 중 오류가 발생했습니다.', errorCode: 'UPDATE_ERROR' };
    }
  }

  async onDeleteCardNews(input: OnDeleteCardNewsInput, userId: string): Promise<OnDeleteCardNewsOutput> {
    try {
      const cardNews = await this.cardNewsRepo.findOne({ where: { id: input.id, creatorId: userId, deletedAt: IsNull() } });
      if (!cardNews) {
        return { success: false, message: '카드뉴스를 찾을 수 없거나 권한이 없습니다.', errorCode: 'NOT_FOUND' };
      }

      await this.cardNewsRepo.softDelete({ id: input.id });
      this.logger.log(`[onDeleteCardNews] id=${input.id} userId=${userId}`);
      return { success: true, message: '카드뉴스가 삭제되었습니다.' };
    } catch (error) {
      this.logger.error('[onDeleteCardNews] error', error);
      return { success: false, message: '카드뉴스 삭제 중 오류가 발생했습니다.', errorCode: 'DELETE_ERROR' };
    }
  }

  async onDuplicateCardNews(id: string, userId: string): Promise<OnCreateCardNewsOutput> {
    try {
      const original = await this.cardNewsRepo.findOne({
        where: { id, creatorId: userId },
        relations: { slides: { elements: true } },
      });
      if (!original) {
        return { success: false, message: '원본 카드뉴스를 찾을 수 없습니다.', errorCode: 'NOT_FOUND' };
      }

      const duplicate = this.cardNewsRepo.create({
        title: `${original.title} (복사본)`,
        description: original.description,
        tags: original.tags,
        creatorId: userId,
        isPublic: false,
      });
      await this.cardNewsRepo.save(duplicate);
      return { success: true, cardNews: duplicate };
    } catch (error) {
      this.logger.error('[onDuplicateCardNews] error', error);
      return { success: false, message: '복제 중 오류가 발생했습니다.', errorCode: 'DUPLICATE_ERROR' };
    }
  }
}
