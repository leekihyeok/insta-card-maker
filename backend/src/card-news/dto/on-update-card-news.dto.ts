import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsOptional, IsString } from 'class-validator';
import { BaseOutput } from '../../common/dto/base-output.dto';
import { CardNews, CardNewsStatus } from '../../database/entities/card-news.entity';

@InputType()
export class OnUpdateCardNewsInput {
  @Field()
  @IsString()
  id: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  title?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  description?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  thumbnailUrl?: string;

  @Field(() => CardNewsStatus, { nullable: true })
  @IsOptional()
  status?: CardNewsStatus;

  @Field(() => Boolean, { nullable: true })
  @IsOptional()
  isPublic?: boolean;

  @Field(() => Boolean, { nullable: true })
  @IsOptional()
  isTemplate?: boolean;

  @Field(() => [String], { nullable: true })
  @IsOptional()
  tags?: string[];
}

@ObjectType()
export class OnUpdateCardNewsOutput extends BaseOutput {
  @Field(() => CardNews, { nullable: true })
  cardNews?: CardNews;
}
