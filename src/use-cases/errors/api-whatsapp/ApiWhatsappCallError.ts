import { DefaultError } from '@/utils/errors';

export class ApiWhatsappCallError extends DefaultError {
  constructor() {
    super('Error calling whatsapp api');
  }
}
