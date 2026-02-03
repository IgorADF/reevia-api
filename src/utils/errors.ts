import { getErrorResData } from './axios';

export class DefaultError extends Error {
  constructor(message: string) {
    super(message);
  }
}

export function serializeError(error: unknown): unknown {
  const { error: axios_errors, is_axios_error } = getErrorResData(error);
  if (is_axios_error) return axios_errors;

  if (!(error instanceof Error)) return error;

  const serialized: Record<string, unknown> = {};

  for (const key of Object.getOwnPropertyNames(error)) {
    serialized[key] = (error as never)?.[key];
  }

  return serialized;
}
