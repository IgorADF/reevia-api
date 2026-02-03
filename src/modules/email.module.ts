import { EMAIL_TOKEN } from '@/email/email.interface';
import { EmailService } from '@/email/email.service';
import { Global, Module } from '@nestjs/common';

@Global()
@Module({
  providers: [
    {
      provide: EMAIL_TOKEN,
      useClass: EmailService,
    },
  ],
  exports: [
    {
      provide: EMAIL_TOKEN,
      useClass: EmailService,
    },
  ],
})
export class EmailModule {}
