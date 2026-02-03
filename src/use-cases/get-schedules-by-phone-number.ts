import { Inject, Injectable } from '@nestjs/common';
import {
  AGENDA_SCHEDULES_REPOSITORY_TOKEN,
  AgendaSchedulesRepositoryInterface,
} from '@/repositories/interfaces/agenda-schedules.interface';
import { EntityNotFound } from './errors/EntityNotFound';
import {
  CONNECTED_PHONES_REPOSITORY_TOKEN,
  ConnectedPhonesRepositoryInterface,
} from '@/repositories/interfaces/connected-phones.interface';
import { getZoneNowDatetime } from '@/utils/date';
import { FormatAgendaSchedulesSimpleInfos } from './format-agenda-schedules-simple-infos';

@Injectable()
export class GetSchedulesByPhoneNumberUseCase {
  constructor(
    @Inject(AGENDA_SCHEDULES_REPOSITORY_TOKEN)
    private agendaSchedulesRepository: AgendaSchedulesRepositoryInterface,
    @Inject(CONNECTED_PHONES_REPOSITORY_TOKEN)
    private connectedPhonesRepository: ConnectedPhonesRepositoryInterface,
  ) {}

  async execute(
    whatsapp_phone_number_id: string,
    contact_phone_number: string,
  ) {
    const agenda =
      await this.connectedPhonesRepository.getAgendaFromWhatsappPhoneNumberId(
        whatsapp_phone_number_id,
      );

    if (!agenda) {
      throw new EntityNotFound();
    }

    const agenda_schedules =
      await this.agendaSchedulesRepository.getNextFromContactNumber(
        contact_phone_number,
        getZoneNowDatetime().toJSDate(),
      );

    const agenda_schedules_formatted =
      FormatAgendaSchedulesSimpleInfos.execute(agenda_schedules);

    return {
      schedules: agenda_schedules_formatted,
    };
  }
}
