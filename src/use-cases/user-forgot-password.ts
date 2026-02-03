import {
  UserRepositoryInterface,
  USERS_REPOSITORY_TOKEN,
} from '../repositories/interfaces/users.interface';
import { EntityNotFound } from './errors/EntityNotFound';
import { Inject, Injectable } from '@nestjs/common';
import { EMAIL_TOKEN, EmailInterface } from '@/email/email.interface';
import { ConfigService } from '@nestjs/config';
import { Env } from '@/env/env';
import { JwtService } from '@nestjs/jwt';
import { SendMailError } from './errors/SendMailError';

@Injectable()
export class UserForgotPasswordUseCase {
  constructor(
    @Inject(USERS_REPOSITORY_TOKEN)
    private userRepository: UserRepositoryInterface,
    @Inject(EMAIL_TOKEN) private emailService: EmailInterface,
    private configService: ConfigService<Env, true>,
    private jwtService: JwtService,
  ) {}

  async execute(user_email: string) {
    /* Attention: Password Must Not Be Returned To Client */

    const user =
      await this.userRepository.getUserByEmailWithPassword(user_email);

    if (!user) {
      throw new EntityNotFound();
    }

    const recover_token = this.createUserRecoverToken(user.id);

    try {
      await this.sendEmail(user_email, recover_token);
    } catch (error) {
      console.error(error);
      throw new SendMailError();
    }
  }

  createUserRecoverToken(user_id: string) {
    const recoverSecret = this.configService.get(
      'RECOVER_PASSWORD_TOKEN_SECRET',
      { infer: true },
    );

    const token = this.jwtService.sign(
      { user_id },
      { secret: recoverSecret, expiresIn: '1h' },
    );

    return token;
  }

  async sendEmail(userEmail: string, recoverToken: string) {
    const clientUrl = this.configService.get('CLIENT_URL', { infer: true });

    const clientUrlObj = new URL(clientUrl);
    clientUrlObj.pathname += `forgot-password/${recoverToken}`;

    const finalEmailUrl = clientUrlObj.toString();

    await this.emailService.sendMail({
      subject: 'WhatsAtend - Recuperação de Senha',
      to: userEmail,
      htmlBody: `
    <p>Para continuar com a recuperação de senha da sua conta, acesse o link abaixo:</p>
     <a href="${finalEmailUrl}" target="_blank" style="color: blue; text-decoration: none;">
      Clique Aqui
    </a>
  `,
    });
  }
}
