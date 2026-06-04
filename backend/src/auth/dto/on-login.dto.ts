import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';
import { BaseOutput } from '../../common/dto/base-output.dto';
import { User } from '../../database/entities/user.entity';

@InputType()
export class OnLoginInput {
  @Field()
  @IsEmail({}, { message: '올바른 이메일 형식이 아닙니다.' })
  email: string;

  @Field()
  @IsString()
  @MinLength(6, { message: '비밀번호는 6자 이상이어야 합니다.' })
  password: string;
}

@InputType()
export class OnRegisterInput {
  @Field()
  @IsEmail()
  email: string;

  @Field()
  @IsString()
  @MinLength(6)
  password: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  nickname?: string;
}

@InputType()
export class OnWalletLoginInput {
  @Field()
  @IsString()
  walletAddress: string;

  @Field()
  @IsString()
  signature: string;

  @Field()
  @IsString()
  message: string;
}

@ObjectType()
export class OnLoginOutput extends BaseOutput {
  @Field({ nullable: true })
  accessToken?: string;

  @Field({ nullable: true })
  refreshToken?: string;

  @Field(() => User, { nullable: true })
  user?: User;
}
