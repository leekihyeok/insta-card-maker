import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsOptional, IsString, MaxLength } from 'class-validator';
import { BaseOutput } from '../../common/dto/base-output.dto';
import { CardNews } from '../../database/entities/card-news.entity';

@InputType()
export class OnCreateCardNewsInput {
  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  description?: string;

  @Field(() => [String], { nullable: true })
  @IsOptional()
  tags?: string[];
}

@ObjectType()
export class OnCreateCardNewsOutput extends BaseOutput {
  @Field(() => CardNews, { nullable: true })
  cardNews?: CardNews;
}
