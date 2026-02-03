import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
} from '@nestjs/common';

import { WhatsappReceiveMessageUseCase } from '@/use-cases/whatsapp-receive-message';
import { Request, Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { Env } from '@/env/env';
import { UseWhatsappAuthGuard } from '../guards/whatsapp-auth.guard';

@Controller('/messages')
export class MessagesController {
  constructor(
    private whatsappReceiveMessageUseCase: WhatsappReceiveMessageUseCase,
    private configService: ConfigService<Env, true>,
  ) {}

  @Get('/receive-whatsapp')
  @HttpCode(200)
  @UseWhatsappAuthGuard()
  async getWhatsapp(@Req() req: Request, @Res() res: Response) {
    const mode = req.query?.['hub.mode'];
    const token = req.query?.['hub.verify_token'];
    const challenge = req.query?.['hub.challenge'];

    const WEBHOOK_VERIFY_TOKEN = this.configService.get(
      'WHATSAPP_WEBHOOK_TOKEN',
    );

    if (mode === 'subscribe' && token === WEBHOOK_VERIFY_TOKEN) {
      res.status(200).send(challenge);
    } else {
      res.sendStatus(403);
    }
  }

  @Post('/receive-whatsapp')
  @HttpCode(200)
  // @UseGuards(WhatsappAuthGuard)
  async receiveWhatsapp(@Body() body: unknown, @Res() res: Response) {
    const enviroment = this.configService.get('NODE_ENV', { infer: true });
    const is_prod_env = enviroment == 'production';

    if (is_prod_env) {
      res.sendStatus(200);
      await this.whatsappReceiveMessageUseCase.execute(body);
      return;
    }

    await this.whatsappReceiveMessageUseCase.execute(body);
    res.sendStatus(200);
  }
}
