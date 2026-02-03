import {
  RequestVerificationCodeOnUserCreationDto,
  RequestVerificationCodeOnUserCreationSchema,
  RequestVerificationCodeOnUserCreationUseCase,
} from '@/use-cases/request-verification-code-on-user-creation';
import { Body, Controller, HttpCode, Post, Put, Req } from '@nestjs/common';
import { ZodValidationPipe } from '../pipes/zod-validation.pipe';
import {
  CreateUserDto,
  CreateUserSchema,
  CreateUserUseCase,
} from '@/use-cases/create-user';
import { UseAuthGuard } from '../guards/auth.guard';
import {
  UpdateUserDto,
  UpdateUserSchema,
  UpdateUserUseCase,
} from '@/use-cases/update-user';
import { RequestAuthUser } from '@/@types/RequestAuthUser';
import { UserAuthData } from '@/@types/UserAuthData';

@Controller('/users')
export class UsersController {
  constructor(
    private requestVerificationCodeOnUserCreationUseCase: RequestVerificationCodeOnUserCreationUseCase,
    private createUserUseCase: CreateUserUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
  ) {}

  @Post()
  @HttpCode(200)
  async create(
    @Body(new ZodValidationPipe(CreateUserSchema))
    body: CreateUserDto,
  ) {
    await this.createUserUseCase.execute(body);
  }

  @Put()
  @UseAuthGuard()
  @HttpCode(200)
  async update(
    @Body(new ZodValidationPipe(UpdateUserSchema)) body: UpdateUserDto,
    @Req() req: RequestAuthUser,
  ) {
    const updated_user_data = await this.updateUserUseCase.execute(
      body,
      req.user_id,
    );

    if (updated_user_data) {
      const user: UserAuthData = {
        email: updated_user_data.email,
        name: updated_user_data.name,
        is_first_login: updated_user_data.is_first_login,
      };

      return { user };
    }

    return { user: undefined };
  }

  @Post('request-creation-code')
  @HttpCode(200)
  async requestCreationCode(
    @Body(new ZodValidationPipe(RequestVerificationCodeOnUserCreationSchema))
    body: RequestVerificationCodeOnUserCreationDto,
  ) {
    return await this.requestVerificationCodeOnUserCreationUseCase.execute(
      body,
    );
  }
}
