import {
  AuthUserDto,
  AuthUserSchema,
  AuthUserUseCase,
} from '@/use-cases/auth-user';
import {
  Controller,
  Post,
  Body,
  Res,
  BadRequestException,
  Get,
  Req,
  Param,
  Put,
  HttpCode,
} from '@nestjs/common';
import { ZodValidationPipe } from '../pipes/zod-validation.pipe';
import { ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { Response } from 'express';
import { InvalidCredential } from '@/use-cases/errors/InvalidCredential';
import { ConfigService } from '@nestjs/config';
import { Env } from '@/env/env';
import { RequestAuthUser } from '@/@types/RequestAuthUser';
import { GetCurrentUserDataUseCase } from '@/use-cases/get-current-user-data';
import { UserForgotPasswordUseCase } from '@/use-cases/user-forgot-password';
import {
  UpdateUserForgotPassword,
  UpdateUserForgotPasswordDto,
  UpdateUserForgotPasswordSchema,
} from '@/use-cases/update-user-forgot-password';
import { RequestUserPasswordResetUseCase } from '@/use-cases/request-user-password-reset';
import { createCookieObj } from '@/utils/axios';
import { UseAuthGuard } from '../guards/auth.guard';
import { AuthCreateTokensUseCase } from '@/use-cases/auth-create-tokens';
import { UserAuthData } from '@/@types/UserAuthData';

@Controller('auth')
export class AuthController {
  constructor(
    private configService: ConfigService<Env, true>,
    private authUserUseCase: AuthUserUseCase,
    private authCreateTokensUseCase: AuthCreateTokensUseCase,
    private getCurrentUserDataUseCase: GetCurrentUserDataUseCase,
    private requestUserPasswordResetUseCase: RequestUserPasswordResetUseCase,
    private userForgotPasswordUseCase: UserForgotPasswordUseCase,
    private updateUserForgotPassword: UpdateUserForgotPassword,
  ) {}

  @Post()
  @HttpCode(200)
  @ApiBody({
    // 👈 Sobrescrevido schema para alterar example
    schema: {
      type: 'object',
      properties: {
        email: { type: 'string', example: 'user@example.com' },
        password: { type: 'string', example: '123456aA!' },
      },
    },
  })
  async auth(
    @Body(new ZodValidationPipe(AuthUserSchema)) body: AuthUserDto,
    @Res() res: Response,
  ) {
    let id: string;
    let userData: UserAuthData;

    try {
      const {
        id: _id,
        email,
        name,
        is_first_login,
      } = await this.authUserUseCase.execute(body);

      id = _id;
      userData = { email, name, is_first_login };
    } catch (error) {
      if (error instanceof InvalidCredential) {
        throw new BadRequestException(error);
      }

      throw error;
    }

    const enviroment = this.configService.get('NODE_ENV', {
      infer: true,
    });

    const { authToken, expiresInMil: expiresInMilAuthToken } =
      this.authCreateTokensUseCase.createAuthToken({
        user_id: id,
      });

    res.cookie(
      'auth_token',
      authToken,
      createCookieObj({ enviroment, maxAge: expiresInMilAuthToken }),
    );

    const { refreshToken, expiresInMil: expiresInMilRefreshToken } =
      this.authCreateTokensUseCase.createRefreshToken({
        user_id: id,
      });

    res.cookie(
      'refresh_token',
      refreshToken,
      createCookieObj({ enviroment, maxAge: expiresInMilRefreshToken }),
    );

    res.status(200).send({ user: userData });
  }

  @Get('/me')
  @ApiBearerAuth()
  @UseAuthGuard()
  async me(@Req() request: RequestAuthUser) {
    const user_id: string = request.user_id;

    const { email, name, is_first_login } =
      await this.getCurrentUserDataUseCase.execute(user_id);

    const userAuthData: UserAuthData = {
      email,
      name,
      is_first_login,
    };

    return { user: userAuthData };
  }

  // @Post('reset-password/:user_id')
  // @HttpCode(200)
  // @ApiBearerAuth()
  // async resetPassword(
  //   @Param('user_id') user_id: string,
  //   @Req() request: RequestAuthUser,
  // ) {
  //   await this.requestUserPasswordResetUseCase.execute(user_id);
  // }

  @Post('/password-recover-request/:user_email')
  @HttpCode(200)
  async requestUserPasswordRecover(@Param('user_email') user_email: string) {
    await this.userForgotPasswordUseCase.execute(user_email);
  }

  @Post('/logout')
  @HttpCode(200)
  async logout(@Res({ passthrough: true }) res: Response) {
    const enviroment = this.configService.get('NODE_ENV', {
      infer: true,
    });

    res.clearCookie(
      'auth_token',
      createCookieObj({ enviroment, is_clear_cookie: true }),
    );

    res.clearCookie(
      'refresh_token',
      createCookieObj({ enviroment, is_clear_cookie: true }),
    );
  }

  @Put('/update-recover-password/:recover_token')
  async updateRecoverPassword(
    @Param('recover_token') recover_token: string,
    @Body(new ZodValidationPipe(UpdateUserForgotPasswordSchema))
    body: UpdateUserForgotPasswordDto,
  ) {
    await this.updateUserForgotPassword.execute(recover_token, body);
  }
}
