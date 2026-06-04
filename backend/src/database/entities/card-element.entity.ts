import { Field, Float, InputType, Int, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Column, Entity, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from './base.entity';
import { CardSlide } from './card-slide.entity';

export enum ElementType {
  TEXT = 'TEXT',
  IMAGE = 'IMAGE',
  SHAPE = 'SHAPE',
  STICKER = 'STICKER',
}

export enum TextAlign {
  LEFT = 'LEFT',
  CENTER = 'CENTER',
  RIGHT = 'RIGHT',
  JUSTIFY = 'JUSTIFY',
}

export enum ShapeType {
  RECT = 'RECT',
  CIRCLE = 'CIRCLE',
  TRIANGLE = 'TRIANGLE',
  LINE = 'LINE',
  ARROW = 'ARROW',
}

registerEnumType(ElementType, { name: 'ElementType' });
registerEnumType(TextAlign, { name: 'TextAlign' });
registerEnumType(ShapeType, { name: 'ShapeType' });

@InputType('TextShadowInput', { isAbstract: true })
@ObjectType('TextShadowType')
export class TextShadow {
  @Field()
  color: string;
  @Field(() => Float)
  blur: number;
  @Field(() => Float)
  offsetX: number;
  @Field(() => Float)
  offsetY: number;
}

@InputType('ImageFilterInput', { isAbstract: true })
@ObjectType('ImageFilterType')
export class ImageFilter {
  @Field(() => Float, { nullable: true })
  brightness?: number;
  @Field(() => Float, { nullable: true })
  contrast?: number;
  @Field(() => Float, { nullable: true })
  saturation?: number;
  @Field(() => Float, { nullable: true })
  blur?: number;
  @Field(() => Float, { nullable: true })
  grayscale?: number;
  @Field({ nullable: true })
  sepia?: boolean;
}

@InputType('CropConfigInput', { isAbstract: true })
@ObjectType('CropConfigType')
export class CropConfig {
  @Field(() => Float)
  x: number;
  @Field(() => Float)
  y: number;
  @Field(() => Float)
  width: number;
  @Field(() => Float)
  height: number;
}

@InputType('CardElementInput', { isAbstract: true })
@ObjectType()
@Entity({ name: 'card_elements', schema: 'instagram_maker' })
export class CardElement extends BaseEntity {
  @Field(() => ElementType)
  @Column({ name: 'type', type: 'enum', enum: ElementType, comment: '요소 타입' })
  type: ElementType;

  @Field(() => Float)
  @Column({ name: 'x', type: 'float', default: 0, comment: 'X 좌표' })
  x: number;

  @Field(() => Float)
  @Column({ name: 'y', type: 'float', default: 0, comment: 'Y 좌표' })
  y: number;

  @Field(() => Float)
  @Column({ name: 'width', type: 'float', default: 200, comment: '가로 크기' })
  width: number;

  @Field(() => Float)
  @Column({ name: 'height', type: 'float', default: 200, comment: '세로 크기' })
  height: number;

  @Field(() => Float)
  @Column({ name: 'rotation', type: 'float', default: 0, comment: '회전 각도' })
  rotation: number;

  @Field(() => Float)
  @Column({ name: 'opacity', type: 'float', default: 1, comment: '불투명도' })
  opacity: number;

  @Field(() => Int)
  @Column({ name: 'z_index', default: 0, comment: '레이어 순서' })
  zIndex: number;

  @Field(() => Boolean)
  @Column({ name: 'is_locked', default: false, comment: '잠금 여부' })
  isLocked: boolean;

  @Field(() => Boolean)
  @Column({ name: 'is_visible', default: true, comment: '표시 여부' })
  isVisible: boolean;

  // TEXT 전용 필드
  @Field({ nullable: true })
  @Column({ name: 'content', type: 'text', nullable: true, comment: '텍스트 내용' })
  content?: string;

  @Field({ nullable: true })
  @Column({ name: 'font_family', length: 100, nullable: true, default: 'Noto Sans KR', comment: '폰트' })
  fontFamily?: string;

  @Field(() => Float, { nullable: true })
  @Column({ name: 'font_size', type: 'float', nullable: true, default: 24, comment: '폰트 크기' })
  fontSize?: number;

  @Field(() => Int, { nullable: true })
  @Column({ name: 'font_weight', nullable: true, default: 400, comment: '폰트 굵기' })
  fontWeight?: number;

  @Field({ nullable: true })
  @Column({ name: 'font_color', length: 50, nullable: true, default: '#000000', comment: '폰트 색상' })
  fontColor?: string;

  @Field(() => Float, { nullable: true })
  @Column({ name: 'line_height', type: 'float', nullable: true, default: 1.5, comment: '줄간격' })
  lineHeight?: number;

  @Field(() => Float, { nullable: true })
  @Column({ name: 'letter_spacing', type: 'float', nullable: true, default: 0, comment: '자간' })
  letterSpacing?: number;

  @Field(() => TextAlign, { nullable: true })
  @Column({ name: 'text_align', type: 'enum', enum: TextAlign, nullable: true, default: TextAlign.LEFT, comment: '텍스트 정렬' })
  textAlign?: TextAlign;

  @Field(() => TextShadow, { nullable: true })
  @Column({ name: 'text_shadow', type: 'json', nullable: true, comment: '텍스트 그림자' })
  textShadow?: TextShadow;

  @Field(() => Boolean, { nullable: true })
  @Column({ name: 'is_italic', nullable: true, default: false, comment: '이탤릭 여부' })
  isItalic?: boolean;

  @Field(() => Boolean, { nullable: true })
  @Column({ name: 'is_underline', nullable: true, default: false, comment: '밑줄 여부' })
  isUnderline?: boolean;

  // IMAGE / AI_IMAGE 전용 필드
  @Field({ nullable: true })
  @Column({ name: 'image_url', length: 512, nullable: true, comment: '이미지 URL' })
  imageUrl?: string;

  @Field(() => ImageFilter, { nullable: true })
  @Column({ name: 'image_filter', type: 'json', nullable: true, comment: '이미지 필터' })
  imageFilter?: ImageFilter;

  @Field(() => CropConfig, { nullable: true })
  @Column({ name: 'crop_config', type: 'json', nullable: true, comment: '크롭 설정' })
  cropConfig?: CropConfig;

  // SHAPE 전용 필드
  @Field(() => ShapeType, { nullable: true })
  @Column({ name: 'shape_type', type: 'enum', enum: ShapeType, nullable: true, comment: '도형 종류' })
  shapeType?: ShapeType;

  @Field({ nullable: true })
  @Column({ name: 'fill_color', length: 50, nullable: true, comment: '채우기 색상' })
  fillColor?: string;

  @Field({ nullable: true })
  @Column({ name: 'stroke_color', length: 50, nullable: true, comment: '테두리 색상' })
  strokeColor?: string;

  @Field(() => Float, { nullable: true })
  @Column({ name: 'stroke_width', type: 'float', nullable: true, default: 0, comment: '테두리 두께' })
  strokeWidth?: number;

  @Field({ nullable: true })
  @Column({ name: 'slide_id', nullable: true, comment: '슬라이드 ID' })
  slideId?: string;

  @Field(() => CardSlide, { nullable: true })
  @ManyToOne(() => CardSlide, (slide) => slide.elements, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'slide_id' })
  slide?: CardSlide;
}
