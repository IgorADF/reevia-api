import { RequestAuthUser } from '@/@types/RequestAuthUser';
import { Env } from '@/env/env';
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Logger,
  UseGuards,
  applyDecorators,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
class WhatsappAuthGuard implements CanActivate {
  private logger = new Logger(WhatsappAuthGuard.name);

  constructor(private configService: ConfigService<Env, true>) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<RequestAuthUser>();

    const token = request.query?.['hub.verify_token'];

    this.logger.log('Query params: ', request.query);
    this.logger.log('Headers: ', request.headers);

    const WEBHOOK_VERIFY_TOKEN = this.configService.get(
      'WHATSAPP_WEBHOOK_TOKEN',
    );

    if (token === WEBHOOK_VERIFY_TOKEN) {
      return true;
    }

    throw new ForbiddenException();
  }
}

export function UseWhatsappAuthGuard() {
  return applyDecorators(UseGuards(WhatsappAuthGuard));
}
