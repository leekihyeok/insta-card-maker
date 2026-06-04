import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType({ isAbstract: true })
export abstract class BaseOutput {
  @Field(() => Boolean)
  success: boolean;

  @Field({ nullable: true })
  message?: string;

  @Field({ nullable: true })
  errorCode?: string;
}

@ObjectType({ isAbstract: true })
export abstract class PaginationOutput extends BaseOutput {
  @Field(() => Number, { nullable: true })
  total?: number;

  @Field(() => Number, { nullable: true })
  page?: number;

  @Field(() => Number, { nullable: true })
  limit?: number;

  @Field(() => Number, { nullable: true })
  totalPages?: number;
}
