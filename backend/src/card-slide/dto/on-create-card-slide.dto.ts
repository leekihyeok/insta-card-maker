import { Field, InputType, Int, ObjectType } from '@nestjs/graphql';
import { IsInt, IsOptional, IsString } from 'class-validator';
import { BaseOutput } from '../../common/dto/base-output.dto';
import { CardSlide, BackgroundType, GradientConfig } from '../../database/entities/card-slide.entity';

@InputType()
export class OnCreateCardSlideInput {
  @Field()
  @IsString()
  cardNewsId: string;

  @Field(() => Int, { nullable: true })
  @IsOptional()
  @IsInt()
  orderIndex?: number;

  @Field(() => BackgroundType, { nullable: true })
  @IsOptional()
  bgType?: BackgroundType;

  @Field({ nullable: true })
  @IsOptional()
  bgColor?: string;

  @Field(() => Int, { nullable: true })
  @IsOptional()
  canvasWidth?: number;

  @Field(() => Int, { nullable: true })
  @IsOptional()
  canvasHeight?: number;
}

@ObjectType()
export class OnCreateCardSlideOutput extends BaseOutput {
  @Field(() => CardSlide, { nullable: true })
  cardSlide?: CardSlide;
}
