import { DefaultError } from '@/utils/errors';

export class ApiWhatsappGenericCallError extends DefaultError {
  constructor() {
    super('Whatsapp API call error');
  }
}
