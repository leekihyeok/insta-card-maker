import { Field, InputType, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Column, Entity, OneToMany } from 'typeorm';
import { BaseEntity } from './base.entity';
import { CardNews } from './card-news.entity';

export enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER',
}

export enum AuthProvider {
  EMAIL = 'EMAIL',
  WALLET = 'WALLET',
  GOOGLE = 'GOOGLE',
}

registerEnumType(UserRole, { name: 'UserRole' });
registerEnumType(AuthProvider, { name: 'AuthProvider' });

@InputType('UserInput', { isAbstract: true })
@ObjectType()
@Entity({ name: 'users', schema: 'instagram_maker' })
export class User extends BaseEntity {
  @Field({ nullable: true })
  @Column({ name: 'nickname', length: 100, nullable: true, comment: '닉네임' })
  nickname?: string;

  @Field({ nullable: true })
  @Column({ name: 'email', length: 255, nullable: true, unique: true, comment: '이메일' })
  email?: string;

  @Field({ nullable: true })
  @Column({ name: 'password', length: 255, nullable: true, comment: '비밀번호 해시' })
  password?: string;

  @Field({ nullable: true })
  @Column({ name: 'wallet_address', length: 255, nullable: true, unique: true, comment: '지갑 주소' })
  walletAddress?: string;

  @Field({ nullable: true })
  @Column({ name: 'avatar_url', length: 512, nullable: true, comment: '프로필 이미지 URL' })
  avatarUrl?: string;

  @Field(() => UserRole)
  @Column({ name: 'role', type: 'enum', enum: UserRole, default: UserRole.USER, comment: '권한' })
  role: UserRole;

  @Field(() => AuthProvider)
  @Column({ name: 'auth_provider', type: 'enum', enum: AuthProvider, default: AuthProvider.EMAIL, comment: '인증 방식' })
  authProvider: AuthProvider;

  @Field(() => Boolean)
  @Column({ name: 'is_active', default: true, comment: '활성 여부' })
  isActive: boolean;

  @Field(() => [CardNews], { nullable: true })
  @OneToMany(() => CardNews, (cardNews) => cardNews.creator, { lazy: true })
  cardNewsList?: CardNews[];
}
