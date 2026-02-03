import { NestFactory } from '@nestjs/core';
import { AppModule } from './modules/_app.module';
import { ConfigService } from '@nestjs/config';
import { Env } from './env/env';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { GlobalHttpExceptionFilter } from './http/exceptions/global-http-exception.filter';
import { patchNestJsSwagger } from 'nestjs-zod';
import { LoggingInterceptor } from './http/interceptors/logger.interceptor';
import cookieParser from 'cookie-parser';

patchNestJsSwagger();

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['log', 'error', 'warn', 'debug', 'verbose'], // Ativa todos os logs
  });

  /* Server Run */
  const configServer = app.get<ConfigService<Env, true>>(ConfigService);
  const port = configServer.get('PORT', { infer: true });

  /* CORS */
  const client_url = configServer.get('CLIENT_URL', { infer: true });

  app.enableCors({
    origin: client_url,
    credentials: true,
  });

  /* Global Exception */
  app.useGlobalFilters(new GlobalHttpExceptionFilter());

  /* Cookies */
  app.use(cookieParser()); // 🔹 Permite acessar cookies no NestJS

  /* Global Interceptor */
  app.useGlobalInterceptors(new LoggingInterceptor());

  /* Swagger */
  const config = new DocumentBuilder()
    .setTitle('API Doc')
    .setDescription('')
    .setVersion('1.0')
    // .addBearerAuth()
    // .addTag('users')
    .addCookieAuth('auth_token')
    .build();

  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, documentFactory, {
    swaggerOptions: {
      persistAuthorization: true, // Mantém a autorização entre reloads
    },
  });

  // app.useWebSocketAdapter(new CustomWsAdapter(configServer));

  await app.listen(port);
}
bootstrap().catch((err) => {
  console.error('Error during bootstrap:', err);
});
