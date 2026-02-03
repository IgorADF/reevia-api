import { forwardRef, Module } from '@nestjs/common';
import { AuthUserUseCase } from '@/use-cases/auth-user';
import { AuthController } from '@/http/controllers/auth.controller';
import { GetCurrentUserDataUseCase } from '@/use-cases/get-current-user-data';
import { RequestUserPasswordResetUseCase } from '@/use-cases/request-user-password-reset';
import { UserForgotPasswordUseCase } from '@/use-cases/user-forgot-password';
import { UpdateUserForgotPassword } from '@/use-cases/update-user-forgot-password';
import { UserModule } from './user.module';
import { AuthCreateTokensUseCase } from '@/use-cases/auth-create-tokens';

@Module({
  imports: [forwardRef(() => UserModule)],
  controllers: [AuthController],
  providers: [
    AuthUserUseCase,
    AuthCreateTokensUseCase,
    GetCurrentUserDataUseCase,
    RequestUserPasswordResetUseCase,
    UserForgotPasswordUseCase,
    UpdateUserForgotPassword,
  ],
  exports: [AuthCreateTokensUseCase],
})
export class AuthModule {}
