import { Inject, Injectable, Logger } from '@nestjs/common';
import {
  CONNECTED_PHONES_REPOSITORY_TOKEN,
  ConnectedPhonesRepositoryInterface,
} from '@/repositories/interfaces/connected-phones.interface';
import { ApiAgentsCallError } from './errors/api-agents/ApiAgentsCallError';
import {
  LAST_MESSAGES_REPOSITORY_TOKEN,
  LastMessagesRepositoryInterface,
} from '@/repositories/interfaces/last-messages.interface';
import { ECameFromLastMessages } from '@/enums/ECameFromLastMessages';
import { WhatsappEntryMessageType } from '@/@types/WhatsappTypes';
import {
  AGENDA_REPOSITORY_TOKEN,
  AgendaRepositoryInterface,
} from '@/repositories/interfaces/agenda.interface';
import { AgendaAttributesWithRules } from '@/database/models/agendas';
import { FormatAgendaPublicUrl } from './format-agenda-public-url';
import { EApiAgentsErrors } from '@/enums/EApiAgentsErrors';
import { getErrorResData } from '@/utils/axios';
import { InvalidInputForAgents } from './errors/api-agents/InvalidInputForAgents';
import {
  LOGS_REPOSITORY_TOKEN,
  LogsRepositoryInterface,
} from '@/repositories/interfaces/logs.interface';
import {
  WhatsappSendMessageDto,
  WhatsappSendMessageUseCase,
} from './whatsapp-send-message';
import { GetUserCompanyInfosUseCase } from './get-user-compay-infos';

interface AgentsApiServiceResponseInterface {
  code?: string;
  error?: string;
}

type EntryData =
  | {
      can_process: false;
    }
  | {
      can_process: true;
      whatsapp_phone_number_id: string;
      from: string;
      message_text: string;
    };

@Injectable()
export class WhatsappReceiveMessageUseCase {
  private readonly logger = new Logger('WhatsappReceiveMessageUseCase');

  constructor(
    @Inject(CONNECTED_PHONES_REPOSITORY_TOKEN)
    private connectedPhonesRepository: ConnectedPhonesRepositoryInterface,
    @Inject(LAST_MESSAGES_REPOSITORY_TOKEN)
    private lastMessagesRepository: LastMessagesRepositoryInterface,
    @Inject(AGENDA_REPOSITORY_TOKEN)
    private agendaRepository: AgendaRepositoryInterface,
    private formatAgendaPublicUrl: FormatAgendaPublicUrl,
    @Inject(LOGS_REPOSITORY_TOKEN)
    private logsRepository: LogsRepositoryInterface,
    private getUserCompanyInfosUseCase: GetUserCompanyInfosUseCase,
    private whatsappSendMessageUseCase: WhatsappSendMessageUseCase,
  ) {}

  async execute(entry_data: unknown) {
    try {
      await this.createInitialDataOnLog(entry_data);

      const data = this.validateEntryDataInformations(
        entry_data as WhatsappEntryMessageType,
      );

      if (!data?.can_process) {
        return;
      }

      const { message_text, whatsapp_phone_number_id, from } = data;

      const { connectedPhone, user } =
        await this.connectedPhonesRepository.getPhoneNumberData(
          whatsapp_phone_number_id,
        );

      if (!connectedPhone || !user) {
        return;
      }

      const agenda = await this.agendaRepository.getByUser(user.id, true);

      if (!agenda) {
        return;
      }

      const send_phone_number_id = from;
      const receiving_phone_number_id = whatsapp_phone_number_id;
      const message = message_text;

      const { formatted_last_messages, new_message } =
        await this.getAndFormatLastMessages(
          send_phone_number_id,
          receiving_phone_number_id,
          user.id,
          message,
        );

      const companyInfos = await this.getCompanyInfos(user.id);

      const agent_api_body = {
        message,
        send_phone_number_id,
        receiving_phone_number_id,
        user_id: user.id,
        agenda_id: agenda.id,
        agenda_public_url: this.formatAgendaPublicUrl.execute(agenda.id),
        last_messages_rule: JSON.stringify(formatted_last_messages),
        timezone: (agenda as AgendaAttributesWithRules).agendaRules.timezone,
        company_name: companyInfos?.name || null,
        company_description: companyInfos?.description || null,
      };

      this.logger.log(`Agent Api Body: ${JSON.stringify(agent_api_body)}`);

      const { agent_response_message } =
        await this.processMessageByAgentApi(agent_api_body);

      this.logger.log(`Agent response: ${agent_response_message}`);

      const whatsapp_api_body: WhatsappSendMessageDto = {
        auth_token: connectedPhone.whatsapp_access_token,
        phone_number_id: connectedPhone.whatsapp_phone_number_id,
        phone_number_to_receive_message: send_phone_number_id,
        body_text_message: agent_response_message,
      };

      const { success: success_on_send_user_agent_message } =
        await this.sendWhatsappUserResponse(whatsapp_api_body);

      if (success_on_send_user_agent_message) {
        await this.lastMessagesRepository.create(
          [
            new_message,
            {
              came_from: ECameFromLastMessages.ASSISTENT,
              receiving_phone_number: receiving_phone_number_id,
              send_phone_number: send_phone_number_id,
              user_id: user.id,
              message: agent_response_message,
              createdAt: new Date(), //CreatedAt is being set to make order possible
            },
          ],
          null,
        );
      }

      return { success: true };
    } catch (error) {
      this.logger.error(JSON.stringify(error));
      return { success: false };
    }
  }

  async createInitialDataOnLog(data: unknown) {
    this.logger.log('Received whatsapp message');

    await this.logsRepository.create({
      data: JSON.stringify(data),
      from: 'WhatsappReceiveMessageUseCase',
      is_error: false,
    });
  }

  validateEntryDataInformations(
    entry_data: WhatsappEntryMessageType,
  ): EntryData {
    const default_cant_process_return: EntryData = {
      can_process: false,
    };

    if (entry_data?.entry?.length !== 1) {
      this.logger.log('Entry != 1: ', JSON.stringify(entry_data));
      return default_cant_process_return;
    }

    const entry = entry_data.entry[0];

    if (entry?.changes?.length !== 1) {
      this.logger.log('Changes != 1: ', JSON.stringify(entry_data));
      return default_cant_process_return;
    }

    const change = entry.changes[0];

    const phone_number_id = change?.value?.metadata?.phone_number_id;
    if (!phone_number_id) {
      this.logger.log(
        'Change phone_number_id metadata do not exist: ',
        JSON.stringify(entry_data),
      );
      return default_cant_process_return;
    }

    const is_entry_data_message = change.field == 'messages';
    if (!is_entry_data_message) {
      this.logger.log('Change field != messages: ', JSON.stringify(entry_data));
      return default_cant_process_return;
    }

    if (change?.value?.messages?.length != 1) {
      this.logger.log(
        'Change messages length != 1: ',
        JSON.stringify(entry_data),
      );
      return default_cant_process_return;
    }

    const message = change?.value?.messages[0];

    const send_phone_number = message?.from;
    if (!send_phone_number) {
      this.logger.log('Message has no sender: ', JSON.stringify(entry_data));
      return default_cant_process_return;
    }

    const message_text = message?.text?.body;
    if (!message_text) {
      this.logger.log('Message has no text: ', JSON.stringify(entry_data));
      return default_cant_process_return;
    }

    return {
      can_process: true,
      whatsapp_phone_number_id: phone_number_id,
      from: send_phone_number,
      message_text,
    };
  }

  async getAndFormatLastMessages(
    send_phone_number_id: string,
    receiving_phone_number_id: string,
    user_id: string,
    message: string,
  ) {
    const last_messages = await this.lastMessagesRepository.getLastMessages(
      {
        send_phone_number: send_phone_number_id,
        receiving_phone_number: receiving_phone_number_id,
      },
      null,
    );

    const formatted_last_messages = last_messages.map(
      ({
        came_from,
        createdAt,
        receiving_phone_number,
        send_phone_number,
        message,
      }) => {
        return {
          role: came_from,
          message_date: createdAt,
          your_phone_number_id: receiving_phone_number,
          user_phone_number_id: send_phone_number,
          content: message,
        };
      },
    );

    const new_message = {
      user_id,
      came_from: ECameFromLastMessages.USER,
      receiving_phone_number: receiving_phone_number_id,
      send_phone_number: send_phone_number_id,
      message,
      createdAt: new Date(),
    };

    formatted_last_messages.push({
      message_date: new_message.createdAt,
      role: new_message.came_from,
      your_phone_number_id: new_message.receiving_phone_number,
      user_phone_number_id: new_message.send_phone_number,
      content: new_message.message,
    });

    return {
      formatted_last_messages,
      new_message,
    };
  }

  async processMessageByAgentApi(body: unknown) {
    try {
      const message = '';
      return { agent_response_message: message };
    } catch (_error) {
      const { error, is_axios_error } = getErrorResData(_error);

      this.logger.log(
        `processMessageByAgentApi error: ${JSON.stringify(error)}`,
      );

      if (is_axios_error) {
        const errorBody = error as AgentsApiServiceResponseInterface;

        if (errorBody?.code === EApiAgentsErrors.INPUT_GUARD_VALIDATION) {
          throw new InvalidInputForAgents();
        }
      }

      console.error(error);
      throw new ApiAgentsCallError();
    }
  }

  async sendWhatsappUserResponse(data: WhatsappSendMessageDto) {
    try {
      await this.whatsappSendMessageUseCase.execute(data);
      return { success: true };
    } catch {
      return { success: false };
    }
  }

  async getCompanyInfos(user_id: string) {
    try {
      const companyInfos =
        await this.getUserCompanyInfosUseCase.execute(user_id);
      return companyInfos;
    } catch (error) {
      return null;
    }
  }
}
