import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { UseGuards, Logger } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { CardSlideService } from './card-slide.service';
import { OnCreateCardSlideInput, OnCreateCardSlideOutput } from './dto/on-create-card-slide.dto';
import { OnUpdateCardSlideInput, OnUpdateCardSlideOutput } from './dto/on-update-card-slide.dto';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { AuthUser } from '../common/decorators/auth-user.decorator';
import { User } from '../database/entities/user.entity';
import { CardSlide } from '../database/entities/card-slide.entity';
import { Field, ObjectType } from '@nestjs/graphql';
import { BaseOutput } from '../common/dto/base-output.dto';

@ObjectType()
class GetSlidesOutput extends BaseOutput {
  @Field(() => [CardSlide], { nullable: true })
  slides?: CardSlide[];
}

@ObjectType()
class ReorderSlidesOutput extends BaseOutput {}

@Resolver()
@UseGuards(GqlAuthGuard)
export class CardSlideResolver {
  private readonly logger = new Logger(CardSlideResolver.name);

  constructor(private readonly cardSlideService: CardSlideService) {}

  @Mutation(() => OnCreateCardSlideOutput)
  async createCardSlide(
    @Args('input') input: OnCreateCardSlideInput,
    @AuthUser() user: User,
  ): Promise<OnCreateCardSlideOutput> {
    const txId = uuidv4();
    this.logger.log(`[createCardSlide] txId=${txId} cardNewsId=${input.cardNewsId}`);
    try {
      return await this.cardSlideService.onCreateCardSlide(input, user.id);
    } finally {
      this.logger.log(`[createCardSlide] txId=${txId} done`);
    }
  }

  @Query(() => GetSlidesOutput)
  async getSlidesByCardNews(
    @Args('cardNewsId') cardNewsId: string,
    @AuthUser() user: User,
  ): Promise<GetSlidesOutput> {
    const txId = uuidv4();
    this.logger.log(`[getSlidesByCardNews] txId=${txId} cardNewsId=${cardNewsId}`);
    try {
      const result = await this.cardSlideService.onGetSlidesByCardNewsId(cardNewsId, user.id);
      return result as GetSlidesOutput;
    } finally {
      this.logger.log(`[getSlidesByCardNews] txId=${txId} done`);
    }
  }

  @Mutation(() => OnUpdateCardSlideOutput)
  async updateCardSlide(
    @Args('input') input: OnUpdateCardSlideInput,
    @AuthUser() user: User,
  ): Promise<OnUpdateCardSlideOutput> {
    const txId = uuidv4();
    this.logger.log(`[updateCardSlide] txId=${txId} id=${input.id}`);
    try {
      return await this.cardSlideService.onUpdateCardSlide(input, user.id);
    } finally {
      this.logger.log(`[updateCardSlide] txId=${txId} done`);
    }
  }

  @Mutation(() => ReorderSlidesOutput)
  async reorderSlides(
    @Args('cardNewsId') cardNewsId: string,
    @Args('slideIds', { type: () => [String] }) slideIds: string[],
    @AuthUser() user: User,
  ): Promise<ReorderSlidesOutput> {
    const txId = uuidv4();
    this.logger.log(`[reorderSlides] txId=${txId} cardNewsId=${cardNewsId}`);
    try {
      return await this.cardSlideService.onReorderSlides(cardNewsId, slideIds, user.id) as ReorderSlidesOutput;
    } finally {
      this.logger.log(`[reorderSlides] txId=${txId} done`);
    }
  }

  @Mutation(() => OnUpdateCardSlideOutput)
  async saveCanvasJson(
    @Args('slideId') slideId: string,
    @Args('canvasJson') canvasJson: string,
    @AuthUser() user: User,
  ): Promise<OnUpdateCardSlideOutput> {
    const txId = uuidv4();
    this.logger.log(`[saveCanvasJson] txId=${txId} slideId=${slideId}`);
    try {
      return await this.cardSlideService.onSaveCanvasJson(slideId, canvasJson, user.id);
    } finally {
      this.logger.log(`[saveCanvasJson] txId=${txId} done`);
    }
  }

  @Mutation(() => ReorderSlidesOutput)
  async deleteCardSlide(
    @Args('id') id: string,
    @AuthUser() user: User,
  ): Promise<ReorderSlidesOutput> {
    const txId = uuidv4();
    this.logger.log(`[deleteCardSlide] txId=${txId} id=${id}`);
    try {
      return await this.cardSlideService.onDeleteCardSlide(id, user.id) as ReorderSlidesOutput;
    } finally {
      this.logger.log(`[deleteCardSlide] txId=${txId} done`);
    }
  }
}
