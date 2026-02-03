import { Env } from '@/env/env';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { ServerOptions } from 'socket.io';

@Injectable()
export class CustomWsAdapter extends IoAdapter {
  constructor(private configService: ConfigService<Env, true>) {
    super();
  }

  createIOServer(port: number, options: ServerOptions): unknown {
    const allowedOrigin = this.configService.get<string>('CLIENT_URL');

    const cors = {
      origin: allowedOrigin,
      methods: ['GET', 'POST'],
    };

    const customOptions: ServerOptions = {
      ...options,
      cors,
    };

    return super.createIOServer(port, customOptions);
  }
}
