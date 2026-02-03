import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Logger } from '@nestjs/common';
import { Request } from 'express';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

const default_healthz_limit_to_ignore = 100;

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private logger = new Logger('HTTP');
  private healtz_count = default_healthz_limit_to_ignore;

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();
    const { method, url, query, params } = request;
    const body = request.body as unknown;
    const start = Date.now();

    if (url === '/healthz') {
      if (this.healtz_count < default_healthz_limit_to_ignore) {
        this.healtz_count += 1;
        return next.handle();
      } else {
        this.healtz_count = 0;
      }
    }

    this.logger.log(
      `➡️ - ${method} ${url} - Params: ${JSON.stringify(params)} - Query: ${JSON.stringify(query)} - Body: ${JSON.stringify(body)}`,
    );

    return next.handle().pipe(
      tap(() => {
        const duration = Date.now() - start;
        this.logger.log(`⬅️ - ${method} ${url} - ${duration}ms`);
      }),
    );
  }
}
