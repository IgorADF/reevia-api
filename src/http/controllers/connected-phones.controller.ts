import {
  WhatsappIntegratePhoneNumberDto,
  WhatsappIntegratePhoneNumberSchema,
  WhatsappIntegratePhoneNumberUseCase,
} from '@/use-cases/whatsapp-integrate-phone-number';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Req,
} from '@nestjs/common';
import { ZodValidationPipe } from '../pipes/zod-validation.pipe';
import { RequestAuthUser } from '@/@types/RequestAuthUser';
import { ApiBearerAuth } from '@nestjs/swagger';
import { ListConnectedPhonesUseCase } from '@/use-cases/list-connected-phones';
import { WhatsappRemovePhoneNumberIntegrateUseCase } from '@/use-cases/whatsapp-remove-phone-number-integration';
import { UseAuthGuard } from '../guards/auth.guard';

@Controller('/connected-phones')
@ApiBearerAuth()
export class ConnectedPhonesController {
  constructor(
    private whatsappIntegratePhoneNumberUseCase: WhatsappIntegratePhoneNumberUseCase,
    private listConnectedPhonesUseCase: ListConnectedPhonesUseCase,
    private whatsappRemovePhoneNumberIntegrateUseCase: WhatsappRemovePhoneNumberIntegrateUseCase,
  ) {}

  @Get()
  @UseAuthGuard()
  async getConnectedPhones(
    @Req()
    req: RequestAuthUser,
  ) {
    return await this.listConnectedPhonesUseCase.execute(req.user_id);
  }

  @Post('/integrate-whatsapp')
  @HttpCode(200)
  @UseAuthGuard()
  async integrateWhatsapp(
    @Body(new ZodValidationPipe(WhatsappIntegratePhoneNumberSchema))
    body: WhatsappIntegratePhoneNumberDto,
    @Req()
    req: RequestAuthUser,
  ) {
    await this.whatsappIntegratePhoneNumberUseCase.execute(body, req.user_id);
  }

  @Delete('/:id')
  @UseAuthGuard()
  async removeConnectedPhones(
    @Param('id')
    id: string,
    @Req() req: RequestAuthUser,
  ) {
    await this.whatsappRemovePhoneNumberIntegrateUseCase.execute(
      id,
      req.user_id,
    );
  }
}
