import { PipeTransform, BadRequestException, Injectable } from '@nestjs/common';
import { ZodSchema } from 'zod';

@Injectable()
export class ZodValidationPipe implements PipeTransform {
  constructor(private schema: ZodSchema) {}

  transform(value: unknown): unknown {
    const parse = this.schema.safeParse(value);

    if (parse.success === true) {
      return parse.data;
    }

    if (parse.error) {
      throw parse.error;
    }

    throw new BadRequestException('Validation failed');
  }
}
