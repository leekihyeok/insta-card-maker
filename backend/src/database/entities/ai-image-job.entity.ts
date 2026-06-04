import { Field, InputType, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Column, Entity, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from './base.entity';
import { User } from './user.entity';

export enum AIImageJobStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

export enum AIImageStyle {
  REALISTIC = 'REALISTIC',
  ILLUSTRATION = 'ILLUSTRATION',
  MINIMAL = 'MINIMAL',
  INSTAGRAM = 'INSTAGRAM',
  WATERCOLOR = 'WATERCOLOR',
  VINTAGE = 'VINTAGE',
}

registerEnumType(AIImageJobStatus, { name: 'AIImageJobStatus' });
registerEnumType(AIImageStyle, { name: 'AIImageStyle' });

@InputType('AIImageJobInput', { isAbstract: true })
@ObjectType()
@Entity({ name: 'ai_image_jobs', schema: 'instagram_maker' })
export class AIImageJob extends BaseEntity {
  @Field()
  @Column({ name: 'prompt_ko', type: 'text', comment: '한국어 프롬프트' })
  promptKo: string;

  @Field({ nullable: true })
  @Column({ name: 'prompt_en', type: 'text', nullable: true, comment: '번역된 영어 프롬프트' })
  promptEn?: string;

  // enum 대신 varchar — MySQL enum 동기화 이슈 방지
  @Field(() => AIImageStyle)
  @Column({ name: 'style', type: 'varchar', length: 50, default: 'REALISTIC', comment: '이미지 스타일' })
  style: AIImageStyle;

  // status도 varchar로 — 같은 이유
  @Field(() => AIImageJobStatus)
  @Column({ name: 'status', type: 'varchar', length: 20, default: 'PENDING', comment: '작업 상태' })
  status: AIImageJobStatus;

  @Field({ nullable: true })
  @Column({ name: 'result_url', length: 512, nullable: true, comment: '생성된 이미지 URL' })
  resultUrl?: string;

  @Field({ nullable: true })
  @Column({ name: 'error_message', type: 'text', nullable: true, comment: '오류 메시지' })
  errorMessage?: string;

  @Field({ nullable: true })
  @Column({ name: 'queue_job_id', length: 100, nullable: true, comment: 'Bull Queue 작업 ID' })
  queueJobId?: string;

  @Field({ nullable: true })
  @Column({ name: 'user_id', nullable: true, comment: '요청자 ID' })
  userId?: string;

  @Field(() => User, { nullable: true })
  @ManyToOne(() => User, { lazy: true, nullable: true })
  @JoinColumn({ name: 'user_id' })
  user?: User;
}
