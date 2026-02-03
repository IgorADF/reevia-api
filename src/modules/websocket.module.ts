import { Module } from '@nestjs/common';
import { WebSocketHandler } from '../websocket/websocket.gateway';

@Module({
  providers: [WebSocketHandler],
})
export class WebSocketModule {}
