import { DefaultError, serializeError } from '@/utils/errors';
import {
  ExceptionFilter,
  // Catch,
  ArgumentsHost,
  HttpException,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ZodError } from 'zod';
import { UnauthorizedExceptionExt } from '../guards/errors/UnauthorizedException';

// @Catch(HttpException)
export class GlobalHttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('Exception');

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    this.logger.error(
      `❌  ${request.method} ${request.url} - Error Obj: ${JSON.stringify(serializeError(exception as Error))}`,
    );

    if (exception instanceof HttpException) {
      let htppExceptionCode = 'HttpException';

      const exceptionResponse = exception.getResponse();
      if (exceptionResponse instanceof DefaultError) {
        htppExceptionCode = exceptionResponse.constructor.name;
      }

      if (exception instanceof UnauthorizedExceptionExt) {
        htppExceptionCode = exception.code;
      }

      const status = exception.getStatus();

      response.status(status).json({
        statusCode: status,
        errorMessage: exception.message,
        timestamp: new Date().toISOString(),
        path: request.url,
        code: htppExceptionCode,
      });
    } else if (exception instanceof DefaultError) {
      response.status(400).json({
        statusCode: 400,
        errorMessage: exception.message,
        timestamp: new Date().toISOString(),
        path: request.url,
        code: exception.constructor.name,
      });
    } else if (exception instanceof ZodError) {
      response.status(400).json({
        statusCode: 400,
        errorMessage: exception.format(),
        timestamp: new Date().toISOString(),
        path: request.url,
        code: 'ZodError',
      });
    } else {
      response.status(500).json({
        statusCode: 500,
        errorMessage: 'Internal Server Error',
        timestamp: new Date().toISOString(),
        path: request.url,
        code: 'InternalServerError',
      });
    }
  }
}
