import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { User, AuthProvider } from '../database/entities/user.entity';
import { OnLoginInput, OnLoginOutput, OnRegisterInput, OnWalletLoginInput } from './dto/on-login.dto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  private signTokens(user: User) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    const accessToken = this.jwtService.sign(payload, { expiresIn: '1h' });
    const refreshToken = this.jwtService.sign(payload, { expiresIn: '30d' });
    return { accessToken, refreshToken };
  }

  async onRegister(input: OnRegisterInput): Promise<OnLoginOutput> {
    try {
      const exists = await this.userRepo.findOne({ where: { email: input.email }, withDeleted: false });
      if (exists) {
        return { success: false, message: '이미 사용 중인 이메일입니다.', errorCode: 'EMAIL_EXISTS' };
      }

      const hashed = await bcrypt.hash(input.password, 10);
      const user = this.userRepo.create({
        email: input.email,
        password: hashed,
        nickname: input.nickname || input.email.split('@')[0],
        authProvider: AuthProvider.EMAIL,
      });
      await this.userRepo.save(user);

      const tokens = this.signTokens(user);
      this.logger.log(`[Register] userId=${user.id} email=${user.email}`);
      return { success: true, ...tokens, user };
    } catch (error) {
      this.logger.error('[Register] error', error);
      return { success: false, message: '회원가입 중 오류가 발생했습니다.', errorCode: 'REGISTER_ERROR' };
    }
  }

  async onLogin(input: OnLoginInput): Promise<OnLoginOutput> {
    try {
      const user = await this.userRepo.findOne({ where: { email: input.email } });
      if (!user || !user.password) {
        return { success: false, message: '이메일 또는 비밀번호가 올바르지 않습니다.', errorCode: 'INVALID_CREDENTIALS' };
      }

      const valid = await bcrypt.compare(input.password, user.password);
      if (!valid) {
        return { success: false, message: '이메일 또는 비밀번호가 올바르지 않습니다.', errorCode: 'INVALID_CREDENTIALS' };
      }

      if (!user.isActive) {
        return { success: false, message: '비활성화된 계정입니다.', errorCode: 'ACCOUNT_INACTIVE' };
      }

      const tokens = this.signTokens(user);
      this.logger.log(`[Login] userId=${user.id}`);
      return { success: true, ...tokens, user };
    } catch (error) {
      this.logger.error('[Login] error', error);
      return { success: false, message: '로그인 중 오류가 발생했습니다.', errorCode: 'LOGIN_ERROR' };
    }
  }

  async onWalletLogin(input: OnWalletLoginInput): Promise<OnLoginOutput> {
    try {
      const address = input.walletAddress.toLowerCase();
      let user = await this.userRepo.findOne({ where: { walletAddress: address } });

      if (!user) {
        user = this.userRepo.create({
          walletAddress: address,
          nickname: `${address.slice(0, 6)}...${address.slice(-4)}`,
          authProvider: AuthProvider.WALLET,
        });
        await this.userRepo.save(user);
      }

      const tokens = this.signTokens(user);
      return { success: true, ...tokens, user };
    } catch (error) {
      this.logger.error('[WalletLogin] error', error);
      return { success: false, message: '지갑 로그인 중 오류가 발생했습니다.', errorCode: 'WALLET_LOGIN_ERROR' };
    }
  }

  async validateUser(userId: string): Promise<User | null> {
    return this.userRepo.findOne({ where: { id: userId, isActive: true } });
  }

  async onGetMe(userId: string): Promise<User | null> {
    return this.userRepo.findOne({ where: { id: userId } });
  }

  async onGetNonce(): Promise<string> {
    return uuidv4();
  }
}
