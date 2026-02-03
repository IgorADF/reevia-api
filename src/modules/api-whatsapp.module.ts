import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Env } from '@/env/env';
import { ApiWhatsappService } from '@/api-whatsapp/api-whatsapp.service';
import { API_WHATSAPP_TOKEN } from '@/api-whatsapp/api-whatsapp.interface';

@Module({
  imports: [
    HttpModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService<Env, true>) => {
        const baseURL = new URL(configService.get<string>('WHATSAPP_API_URL'));
        baseURL.pathname = `/${configService.get<string>('WHATSAPP_API_VERISON')}`;

        return {
          baseURL: baseURL.toString(),
          headers: {
            'Content-Type': 'application/json',
          },
          timeout:
            configService.get('NODE_ENV', { infer: true }) == 'development'
              ? 60000
              : 20000,
        };
      },
    }),
  ],
  providers: [
    {
      provide: API_WHATSAPP_TOKEN,
      useClass: ApiWhatsappService,
    },
  ],
  exports: [
    {
      provide: API_WHATSAPP_TOKEN,
      useClass: ApiWhatsappService,
    },
  ],
})
export class ApiWhatsappModule {}
