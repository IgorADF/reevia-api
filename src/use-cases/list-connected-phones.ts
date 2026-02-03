import { Inject, Injectable } from '@nestjs/common';
import {
  CONNECTED_PHONES_REPOSITORY_TOKEN,
  ConnectedPhonesRepositoryInterface,
} from '@/repositories/interfaces/connected-phones.interface';

@Injectable()
export class ListConnectedPhonesUseCase {
  constructor(
    @Inject(CONNECTED_PHONES_REPOSITORY_TOKEN)
    private connectedPhonesRepository: ConnectedPhonesRepositoryInterface,
  ) {}

  async execute(user_id: string) {
    const connectedPhones =
      await this.connectedPhonesRepository.listByUserId(user_id);

    const _connectedPhones = connectedPhones.map((e) => {
      const { id, createdAt, name, phone_number } = e;
      return {
        id,
        createdAt,
        name,
        phone_number,
      };
    });

    return _connectedPhones;
  }
}
