import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { UseGuards, Logger } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { Field, ObjectType } from '@nestjs/graphql';
import { AIImageService, OnGenerateAIImageInput, OnGenerateAIImageOutput } from './ai-image.service';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { AuthUser } from '../common/decorators/auth-user.decorator';
import { User } from '../database/entities/user.entity';
import { AIImageJob } from '../database/entities/ai-image-job.entity';
import { BaseOutput } from '../common/dto/base-output.dto';

@ObjectType()
class GetAIImageJobOutput extends BaseOutput {
  @Field(() => AIImageJob, { nullable: true })
  job?: AIImageJob;
}

@ObjectType()
class GetAIImageJobsOutput extends BaseOutput {
  @Field(() => [AIImageJob], { nullable: true })
  jobs?: AIImageJob[];
}

@Resolver()
@UseGuards(GqlAuthGuard)
export class AIImageResolver {
  private readonly logger = new Logger(AIImageResolver.name);

  constructor(private readonly aiImageService: AIImageService) {}

  @Mutation(() => OnGenerateAIImageOutput)
  async generateAIImage(
    @Args('input') input: OnGenerateAIImageInput,
    @AuthUser() user: User,
  ): Promise<OnGenerateAIImageOutput> {
    const txId = uuidv4();
    this.logger.log(`[generateAIImage] txId=${txId} userId=${user.id} prompt="${input.promptKo}"`);
    try {
      return await this.aiImageService.onGenerateAIImage(input, user.id);
    } finally {
      this.logger.log(`[generateAIImage] txId=${txId} done`);
    }
  }

  @Query(() => GetAIImageJobOutput)
  async getAIImageJob(
    @Args('jobId') jobId: string,
    @AuthUser() user: User,
  ): Promise<GetAIImageJobOutput> {
    const result = await this.aiImageService.onGetAIImageJob(jobId, user.id);
    return result as GetAIImageJobOutput;
  }

  @Query(() => GetAIImageJobsOutput)
  async getAIImageJobs(@AuthUser() user: User): Promise<GetAIImageJobsOutput> {
    const result = await this.aiImageService.onGetAIImageJobs(user.id);
    return result as GetAIImageJobsOutput;
  }
}
