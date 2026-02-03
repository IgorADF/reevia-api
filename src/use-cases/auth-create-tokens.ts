import { Injectable } from '@nestjs/common';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Env } from '@/env/env';

@Injectable()
export class AuthCreateTokensUseCase {
  constructor(
    private jwtService: JwtService,
    private configService: ConfigService<Env, true>,
  ) {}

  createAuthToken({ user_id }: { user_id: string }) {
    const jwt_secret = this.configService.get('JWT_AUTH_TOKEN_SECRET', {
      infer: true,
    });

    const { token } = this.createToken(
      { user_id },
      { secret: jwt_secret, expiresIn: '15m' },
    );

    return {
      authToken: token,
      expiresInMil: 15 * 60 * 1000, //15m
    };
  }

  createRefreshToken({ user_id }: { user_id: string }) {
    const jwt_secret = this.configService.get('JWT_REFRESH_TOKEN_SECRET', {
      infer: true,
    });

    const { token } = this.createToken(
      { user_id },
      { secret: jwt_secret, expiresIn: '7d' },
    );

    return {
      refreshToken: token,
      expiresInMil: 7 * 60 * 60 * 24 * 1000, //7d
    };
  }

  private createToken(
    {
      user_id,
    }: {
      user_id: string;
    },
    options: JwtSignOptions = {},
  ) {
    const token = this.jwtService.sign({ user_id }, options);
    return { token };
  }
}
