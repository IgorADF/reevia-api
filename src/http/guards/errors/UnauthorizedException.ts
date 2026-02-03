import { EUnauthorizedException } from '@/enums/EUnauthorizedException';
import { UnauthorizedException } from '@nestjs/common';

export class UnauthorizedExceptionExt extends UnauthorizedException {
  code: EUnauthorizedException;

  constructor(message: string, code: EUnauthorizedException) {
    super(message);
    this.code = code;
  }
}
