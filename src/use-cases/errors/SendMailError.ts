import { DefaultError } from '../../utils/errors';

export class SendMailError extends DefaultError {
  constructor() {
    super('Erro ao enviar email');
  }
}
