import { forwardRef, Module } from '@nestjs/common';
import { SequelizeUserRepository } from '@/repositories/sequelize/users.repository';
import { USERS_REPOSITORY_TOKEN } from '@/repositories/interfaces/users.interface';
import { UsersController } from '@/http/controllers/user.controller';
import { RequestVerificationCodeOnUserCreationUseCase } from '@/use-cases/request-verification-code-on-user-creation';
import { CreateUserUseCase } from '@/use-cases/create-user';
import { ACCOUNT_INTENTIONS_REPOSITORY_TOKEN } from '@/repositories/interfaces/account-intentions.interface';
import { SequelizeAccountIntetions } from '@/repositories/sequelize/account-intentions.repository';
import { EmailModule } from './email.module';
import { UpdateUserUseCase } from '@/use-cases/update-user';
import { AuthModule } from './auth.module';

@Module({
  imports: [EmailModule, forwardRef(() => AuthModule)],
  controllers: [UsersController],
  providers: [
    UpdateUserUseCase,
    RequestVerificationCodeOnUserCreationUseCase,
    CreateUserUseCase,
    { provide: USERS_REPOSITORY_TOKEN, useClass: SequelizeUserRepository },
    {
      provide: ACCOUNT_INTENTIONS_REPOSITORY_TOKEN,
      useClass: SequelizeAccountIntetions,
    },
  ],
  exports: [
    { provide: USERS_REPOSITORY_TOKEN, useClass: SequelizeUserRepository },
    {
      provide: ACCOUNT_INTENTIONS_REPOSITORY_TOKEN,
      useClass: SequelizeAccountIntetions,
    },
  ],
})
export class UserModule {}
