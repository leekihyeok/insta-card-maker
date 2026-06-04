import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { Logger } from '@nestjs/common';
import { AuthService } from './auth.service';
import { OnLoginInput, OnLoginOutput, OnRegisterInput, OnWalletLoginInput } from './dto/on-login.dto';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { AuthUser } from '../common/decorators/auth-user.decorator';
import { IpAddress, UserAgent } from '../common/decorators/ip-address.decorator';
import { User } from '../database/entities/user.entity';

@Resolver()
export class AuthResolver {
  private readonly logger = new Logger(AuthResolver.name);

  constructor(private readonly authService: AuthService) {}

  @Mutation(() => OnLoginOutput)
  async register(
    @Args('input') input: OnRegisterInput,
    @IpAddress() ip: string,
    @UserAgent() ua: string,
  ): Promise<OnLoginOutput> {
    const txId = uuidv4();
    this.logger.log(`[register] txId=${txId} ip=${ip} ua=${ua.slice(0, 80)}`);
    try {
      return await this.authService.onRegister(input);
    } finally {
      this.logger.log(`[register] txId=${txId} done`);
    }
  }

  @Mutation(() => OnLoginOutput)
  async login(
    @Args('input') input: OnLoginInput,
    @IpAddress() ip: string,
    @UserAgent() ua: string,
  ): Promise<OnLoginOutput> {
    const txId = uuidv4();
    this.logger.log(`[login] txId=${txId} ip=${ip}`);
    try {
      return await this.authService.onLogin(input);
    } finally {
      this.logger.log(`[login] txId=${txId} done`);
    }
  }

  @Mutation(() => OnLoginOutput)
  async walletLogin(
    @Args('input') input: OnWalletLoginInput,
    @IpAddress() ip: string,
  ): Promise<OnLoginOutput> {
    const txId = uuidv4();
    this.logger.log(`[walletLogin] txId=${txId} wallet=${input.walletAddress} ip=${ip}`);
    try {
      return await this.authService.onWalletLogin(input);
    } finally {
      this.logger.log(`[walletLogin] txId=${txId} done`);
    }
  }

  @Query(() => User)
  @UseGuards(GqlAuthGuard)
  async me(@AuthUser() user: User): Promise<User | null> {
    return this.authService.onGetMe(user.id);
  }

  @Query(() => String)
  async nonce(): Promise<string> {
    return this.authService.onGetNonce();
  }
}
