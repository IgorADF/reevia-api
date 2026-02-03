import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Env } from '@/env/env';

@Injectable()
export class FormatAgendaPublicUrl {
  constructor(private configService: ConfigService<Env, true>) {}

  execute(agenda_id: string) {
    const client_url = this.configService.get('CLIENT_URL', { infer: true });

    const url = new URL(client_url);
    url.pathname += `agenda/${agenda_id}`;

    return url.toString();
  }
}
