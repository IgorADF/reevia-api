import { Request } from 'express';

export interface RequestAuthUser extends Request {
  user_id: string;
}
