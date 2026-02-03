import { AuthPayload } from '@/@types/AuthPayload';
import { RequestAuthUser } from '@/@types/RequestAuthUser';
import { Env } from '@/env/env';
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  applyDecorators,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Request, Response } from 'express';
import { UnauthorizedExceptionExt } from './errors/UnauthorizedException';
import { EUnauthorizedException } from '@/enums/EUnauthorizedException';
import { createCookieObj } from '@/utils/axios';
import { AuthCreateTokensUseCase } from '@/use-cases/auth-create-tokens';
import { SHOULD_SKIP_GUARD_KEY } from '@/utils/nest';

@Injectable()
class AuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private reflector: Reflector,
    private configService: ConfigService<Env, true>,
    private authCreateTokensUseCase: AuthCreateTokensUseCase,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const shouldSkipValidation = this.shouldSkipValidation(context);
    if (shouldSkipValidation) return true;

    const request = context.switchToHttp().getRequest<RequestAuthUser>();

    const { auth_token, refresh_token } = this.extractTokensFromHeader(request);

    if (!refresh_token) {
      throw new UnauthorizedExceptionExt(
        'Token not found',
        EUnauthorizedException.NO_TOKEN_FOUND,
      );
    }

    if (auth_token) {
      try {
        const { user_id } = this.validateAuthToken(auth_token);

        request.user_id = user_id;
      } catch {
        throw new UnauthorizedExceptionExt(
          'Invalid token',
          EUnauthorizedException.AUTH_TOKEN_INVALID,
        );
      }
    } else {
      try {
        const { user_id } = this.validateRefreshToken(refresh_token);

        const response = context.switchToHttp().getResponse<Response>();
        this.recreateTokens(response, user_id);

        request.user_id = user_id;
      } catch {
        throw new UnauthorizedExceptionExt(
          'Invalid token',
          EUnauthorizedException.REFRESH_TOKEN_INVALID,
        );
      }
    }

    return true;
  }

  /*
    Currenttly this method is not being used, but it is a good practice to have it in case we need to skip the validation in the future.
   */
  shouldSkipValidation(context: ExecutionContext) {
    return false;
    const shouldSkipValidation = this.reflector.getAllAndOverride<boolean>(
      SHOULD_SKIP_GUARD_KEY,
      [context.getHandler(), context.getClass()],
    );

    return shouldSkipValidation === true;
  }

  private extractTokensFromHeader(request: Request) {
    const { auth_token, refresh_token } = request.cookies;

    return {
      auth_token: auth_token as string | null,
      refresh_token: refresh_token as string | null,
    };
  }

  private validateAuthToken(auth_token: string): AuthPayload {
    const auth_token_secret = this.configService.get('JWT_AUTH_TOKEN_SECRET', {
      infer: true,
    });

    const { user_id }: AuthPayload = this.jwtService.verify(auth_token, {
      secret: auth_token_secret,
    });

    if (!user_id) throw new Error('Invalid sub found');

    return { user_id };
  }

  private validateRefreshToken(refresh_token: string) {
    const refresh_token_secret = this.configService.get(
      'JWT_REFRESH_TOKEN_SECRET',
      {
        infer: true,
      },
    );

    const { user_id }: AuthPayload = this.jwtService.verify(refresh_token, {
      secret: refresh_token_secret,
    });

    if (!user_id) throw new Error('Invalid sub found');

    return { user_id };
  }

  private recreateTokens(res: Response, user_id: string) {
    const enviroment = this.configService.get('NODE_ENV', {
      infer: true,
    });

    const { authToken, expiresInMil: expiresInMilAuthToken } =
      this.authCreateTokensUseCase.createAuthToken({
        user_id,
      });

    res.cookie(
      'auth_token',
      authToken,
      createCookieObj({ enviroment, maxAge: expiresInMilAuthToken }),
    );

    const { refreshToken, expiresInMil: expiresInMilRefreshToken } =
      this.authCreateTokensUseCase.createRefreshToken({
        user_id,
      });

    res.cookie(
      'refresh_token',
      refreshToken,
      createCookieObj({ enviroment, maxAge: expiresInMilRefreshToken }),
    );
  }
}

export function UseAuthGuard() {
  return applyDecorators(UseGuards(AuthGuard));
}
