import { Field, InputType, Int, ObjectType } from '@nestjs/graphql';
import { IsInt, IsOptional, IsString } from 'class-validator';
import { BaseOutput } from '../../common/dto/base-output.dto';
import { CardSlide, BackgroundType, GradientConfig } from '../../database/entities/card-slide.entity';

@InputType()
export class OnUpdateCardSlideInput {
  @Field()
  @IsString()
  id: string;

  @Field(() => BackgroundType, { nullable: true })
  @IsOptional()
  bgType?: BackgroundType;

  @Field({ nullable: true })
  @IsOptional()
  bgColor?: string;

  @Field(() => GradientConfig, { nullable: true })
  @IsOptional()
  bgGradient?: GradientConfig;

  @Field({ nullable: true })
  @IsOptional()
  bgImageUrl?: string;

  @Field({ nullable: true })
  @IsOptional()
  canvasJson?: string;

  @Field({ nullable: true })
  @IsOptional()
  previewUrl?: string;

  @Field(() => Int, { nullable: true })
  @IsOptional()
  @IsInt()
  orderIndex?: number;
}

@ObjectType()
export class OnUpdateCardSlideOutput extends BaseOutput {
  @Field(() => CardSlide, { nullable: true })
  cardSlide?: CardSlide;
}
