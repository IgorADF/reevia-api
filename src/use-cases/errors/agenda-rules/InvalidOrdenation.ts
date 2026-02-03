import { DefaultError } from '@/utils/errors';

export class InvalidOrdenation extends DefaultError {
  constructor() {
    super('Invalid ordenation');
  }
}
