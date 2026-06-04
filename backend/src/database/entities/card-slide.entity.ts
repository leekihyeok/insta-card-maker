import { Field, Float, InputType, Int, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Column, Entity, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { BaseEntity } from './base.entity';
import { CardNews } from './card-news.entity';
import { CardElement } from './card-element.entity';

export enum BackgroundType {
  SOLID = 'SOLID',
  GRADIENT = 'GRADIENT',
  IMAGE = 'IMAGE',
  PATTERN = 'PATTERN',
}

registerEnumType(BackgroundType, { name: 'BackgroundType' });

@InputType('GradientStopInput', { isAbstract: true })
@ObjectType('GradientStopType')
export class GradientStop {
  @Field()
  color: string;

  @Field(() => Float)
  position: number;
}

@InputType('GradientConfigInput', { isAbstract: true })
@ObjectType('GradientConfigType')
export class GradientConfig {
  @Field(() => [GradientStop])
  stops: GradientStop[];

  @Field()
  direction: string;

  @Field({ nullable: true })
  type?: string;
}

@InputType('CardSlideInput', { isAbstract: true })
@ObjectType()
@Entity({ name: 'card_slides', schema: 'instagram_maker' })
export class CardSlide extends BaseEntity {
  @Field(() => Int)
  @Column({ name: 'order_index', default: 0, comment: '슬라이드 순서' })
  orderIndex: number;

  @Field(() => BackgroundType)
  @Column({ name: 'bg_type', type: 'enum', enum: BackgroundType, default: BackgroundType.SOLID, comment: '배경 타입' })
  bgType: BackgroundType;

  @Field({ nullable: true })
  @Column({ name: 'bg_color', length: 50, nullable: true, default: '#ffffff', comment: '배경 단색' })
  bgColor?: string;

  @Field(() => GradientConfig, { nullable: true })
  @Column({ name: 'bg_gradient', type: 'json', nullable: true, comment: '배경 그라데이션 설정' })
  bgGradient?: GradientConfig;

  @Field({ nullable: true })
  @Column({ name: 'bg_image_url', length: 512, nullable: true, comment: '배경 이미지 URL' })
  bgImageUrl?: string;

  @Field(() => Int)
  @Column({ name: 'canvas_width', default: 1080, comment: '캔버스 가로 (px)' })
  canvasWidth: number;

  @Field(() => Int)
  @Column({ name: 'canvas_height', default: 1350, comment: '캔버스 세로 (px)' })
  canvasHeight: number;

  @Field({ nullable: true })
  @Column({ name: 'preview_url', length: 512, nullable: true, comment: '슬라이드 미리보기 URL' })
  previewUrl?: string;

  @Field({ nullable: true })
  @Column({ name: 'canvas_json', type: 'longtext', nullable: true, comment: 'Fabric.js 캔버스 JSON 직렬화' })
  canvasJson?: string;

  @Field({ nullable: true })
  @Column({ name: 'card_news_id', nullable: true, comment: '카드뉴스 ID' })
  cardNewsId?: string;

  @Field(() => CardNews, { nullable: true })
  @ManyToOne(() => CardNews, (cn) => cn.slides, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'card_news_id' })
  cardNews?: CardNews;

  @Field(() => [CardElement], { nullable: true })
  @OneToMany(() => CardElement, (el) => el.slide, { cascade: true })
  elements?: CardElement[];
}
