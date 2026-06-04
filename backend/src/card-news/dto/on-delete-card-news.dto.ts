import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsString } from 'class-validator';
import { BaseOutput } from '../../common/dto/base-output.dto';

@InputType()
export class OnDeleteCardNewsInput {
  @Field()
  @IsString()
  id: string;
}

@ObjectType()
export class OnDeleteCardNewsOutput extends BaseOutput {}
