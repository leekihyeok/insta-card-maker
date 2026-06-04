import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { Logger } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { CardNewsService } from './card-news.service';
import { OnCreateCardNewsInput, OnCreateCardNewsOutput } from './dto/on-create-card-news.dto';
import { OnGetCardNewsListInput, OnGetCardNewsListOutput, OnGetCardNewsOutput } from './dto/on-get-card-news.dto';
import { OnUpdateCardNewsInput, OnUpdateCardNewsOutput } from './dto/on-update-card-news.dto';
import { OnDeleteCardNewsInput, OnDeleteCardNewsOutput } from './dto/on-delete-card-news.dto';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { AuthUser } from '../common/decorators/auth-user.decorator';
import { IpAddress, UserAgent } from '../common/decorators/ip-address.decorator';
import { User } from '../database/entities/user.entity';

@Resolver()
@UseGuards(GqlAuthGuard)
export class CardNewsResolver {
  private readonly logger = new Logger(CardNewsResolver.name);

  constructor(private readonly cardNewsService: CardNewsService) {}

  @Mutation(() => OnCreateCardNewsOutput)
  async createCardNews(
    @Args('input') input: OnCreateCardNewsInput,
    @AuthUser() user: User,
    @IpAddress() ip: string,
    @UserAgent() ua: string,
  ): Promise<OnCreateCardNewsOutput> {
    const txId = uuidv4();
    this.logger.log(`[createCardNews] txId=${txId} userId=${user.id} ip=${ip}`);
    try {
      return await this.cardNewsService.onCreateCardNews(input, user);
    } finally {
      this.logger.log(`[createCardNews] txId=${txId} done`);
    }
  }

  @Query(() => OnGetCardNewsOutput)
  async getCardNews(
    @Args('id') id: string,
    @AuthUser() user: User,
  ): Promise<OnGetCardNewsOutput> {
    const txId = uuidv4();
    this.logger.log(`[getCardNews] txId=${txId} id=${id}`);
    try {
      return await this.cardNewsService.onGetCardNews(id, user.id);
    } finally {
      this.logger.log(`[getCardNews] txId=${txId} done`);
    }
  }

  @Query(() => OnGetCardNewsListOutput)
  async getCardNewsList(
    @Args('input') input: OnGetCardNewsListInput,
    @AuthUser() user: User,
  ): Promise<OnGetCardNewsListOutput> {
    const txId = uuidv4();
    this.logger.log(`[getCardNewsList] txId=${txId} userId=${user.id}`);
    try {
      return await this.cardNewsService.onGetCardNewsList(input, user.id);
    } finally {
      this.logger.log(`[getCardNewsList] txId=${txId} done`);
    }
  }

  @Mutation(() => OnUpdateCardNewsOutput)
  async updateCardNews(
    @Args('input') input: OnUpdateCardNewsInput,
    @AuthUser() user: User,
  ): Promise<OnUpdateCardNewsOutput> {
    const txId = uuidv4();
    this.logger.log(`[updateCardNews] txId=${txId} id=${input.id}`);
    try {
      return await this.cardNewsService.onUpdateCardNews(input, user.id);
    } finally {
      this.logger.log(`[updateCardNews] txId=${txId} done`);
    }
  }

  @Mutation(() => OnDeleteCardNewsOutput)
  async deleteCardNews(
    @Args('input') input: OnDeleteCardNewsInput,
    @AuthUser() user: User,
    @IpAddress() ip: string,
  ): Promise<OnDeleteCardNewsOutput> {
    const txId = uuidv4();
    this.logger.log(`[deleteCardNews] txId=${txId} id=${input.id} userId=${user.id} ip=${ip}`);
    try {
      return await this.cardNewsService.onDeleteCardNews(input, user.id);
    } finally {
      this.logger.log(`[deleteCardNews] txId=${txId} done`);
    }
  }

  @Mutation(() => OnCreateCardNewsOutput)
  async duplicateCardNews(
    @Args('id') id: string,
    @AuthUser() user: User,
  ): Promise<OnCreateCardNewsOutput> {
    const txId = uuidv4();
    this.logger.log(`[duplicateCardNews] txId=${txId} id=${id} userId=${user.id}`);
    try {
      return await this.cardNewsService.onDuplicateCardNews(id, user.id);
    } finally {
      this.logger.log(`[duplicateCardNews] txId=${txId} done`);
    }
  }
}
