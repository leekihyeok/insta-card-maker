import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsOptional, IsString } from 'class-validator';
import { BaseOutput, PaginationOutput } from '../../common/dto/base-output.dto';
import { PaginationInput } from '../../common/dto/pagination.dto';
import { CardNews, CardNewsStatus } from '../../database/entities/card-news.entity';

@InputType()
export class OnGetCardNewsListInput extends PaginationInput {
  @Field(() => CardNewsStatus, { nullable: true })
  @IsOptional()
  status?: CardNewsStatus;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  search?: string;

  @Field(() => Boolean, { nullable: true })
  @IsOptional()
  isTemplate?: boolean;
}

@ObjectType()
export class OnGetCardNewsOutput extends BaseOutput {
  @Field(() => CardNews, { nullable: true })
  cardNews?: CardNews;
}

@ObjectType()
export class OnGetCardNewsListOutput extends PaginationOutput {
  @Field(() => [CardNews], { nullable: true })
  cardNewsList?: CardNews[];
}
