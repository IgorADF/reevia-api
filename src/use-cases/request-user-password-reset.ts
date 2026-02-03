import {
  UserRepositoryInterface,
  USERS_REPOSITORY_TOKEN,
} from '../repositories/interfaces/users.interface';
import { generatePassword } from '@/utils/password';
import { hashPassword } from '@/utils/bcrypt';
import { Inject, Injectable, Optional } from '@nestjs/common';
import { EntityNotFound } from './errors/EntityNotFound';
import { SendMailError } from './errors/SendMailError';
import { EMAIL_TOKEN, EmailInterface } from '@/email/email.interface';
import { Sequelize } from 'sequelize-typescript';
import { commitTx, createTx, rollbackTx } from '@/utils/sequelize';

@Injectable()
export class RequestUserPasswordResetUseCase {
  constructor(
    @Inject(USERS_REPOSITORY_TOKEN)
    private userRepository: UserRepositoryInterface,
    @Inject(EMAIL_TOKEN) private emailService: EmailInterface,
    @Optional()
    private sequelize?: Sequelize,
  ) {}
  async execute(user_id: string) {
    const user = await this.userRepository.getUserById(user_id);

    if (!user) {
      throw new EntityNotFound();
    }

    const password = generatePassword();
    const hashedPassword = hashPassword(password);

    const transaction = await createTx(this?.sequelize);

    try {
      await this.userRepository.updateUserPassword(
        {
          user_id: user_id,
          new_password: hashedPassword,
        },
        transaction,
      );

      await this.sendCreationAccountEmail(user.email, user.name, password);

      await commitTx(transaction);

      return user;
    } catch (error) {
      await rollbackTx(transaction);
      throw error;
    }
  }

  async sendCreationAccountEmail(
    userEmail: string,
    userName: string,
    userPassword: string,
  ) {
    try {
      await this.emailService.sendMail({
        subject: 'WhatsAtend - Reset de Senha',
        to: userEmail,
        htmlBody: `
    <h1>Olá, ${userName ?? ''}!</h1>
    <p>Um administrador da sua empresa solicitou um reset de senha para a sua conta.</p>
    <p>Sua nova senha é: <b>${userPassword}</b></p>
    <p><b>ATENÇÃO</b>, não recomendados permanecer com esta senha.</p>
    <p>Ao entrar na plataforma novamente, acesse a tela <b>Perfil</b> para alterar ela.</p>
  `,
      });
    } catch {
      throw new SendMailError();
    }
  }
}
