import { Field, InputType, Int, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Column, Entity, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { BaseEntity } from './base.entity';
import { User } from './user.entity';
import { CardSlide } from './card-slide.entity';

export enum CardNewsStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
}

registerEnumType(CardNewsStatus, { name: 'CardNewsStatus' });

@InputType('CardNewsInput', { isAbstract: true })
@ObjectType()
@Entity({ name: 'card_news', schema: 'instagram_maker' })
export class CardNews extends BaseEntity {
  @Field({ nullable: true })
  @Column({ name: 'title', length: 255, nullable: true, comment: '제목' })
  title?: string;

  @Field({ nullable: true })
  @Column({ name: 'description', type: 'text', nullable: true, comment: '설명' })
  description?: string;

  @Field({ nullable: true })
  @Column({ name: 'thumbnail_url', length: 512, nullable: true, comment: '썸네일 URL' })
  thumbnailUrl?: string;

  @Field(() => CardNewsStatus)
  @Column({ name: 'status', type: 'enum', enum: CardNewsStatus, default: CardNewsStatus.DRAFT, comment: '상태' })
  status: CardNewsStatus;

  @Field(() => Boolean)
  @Column({ name: 'is_public', default: false, comment: '공개 여부' })
  isPublic: boolean;

  @Field(() => Boolean)
  @Column({ name: 'is_template', default: false, comment: '템플릿 여부' })
  isTemplate: boolean;

  @Field(() => [String], { nullable: true })
  @Column({ name: 'tags', type: 'json', nullable: true, comment: '태그 목록' })
  tags?: string[];

  @Field(() => Int)
  @Column({ name: 'view_count', default: 0, comment: '조회수' })
  viewCount: number;

  @Field(() => Int)
  @Column({ name: 'like_count', default: 0, comment: '좋아요 수' })
  likeCount: number;

  @Field({ nullable: true })
  @Column({ name: 'creator_id', nullable: true, comment: '생성자 ID' })
  creatorId?: string;

  @Field(() => User, { nullable: true })
  @ManyToOne(() => User, (user) => user.cardNewsList, { lazy: true, nullable: true })
  @JoinColumn({ name: 'creator_id' })
  creator?: User;

  @Field(() => [CardSlide], { nullable: true })
  @OneToMany(() => CardSlide, (slide) => slide.cardNews, { cascade: true, eager: false })
  slides?: CardSlide[];
}
