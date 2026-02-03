import { AxiosError } from 'axios';
import { CookieOptions } from 'express';

interface GetErrorResDataReturn {
  is_axios_error: boolean;
  error: unknown;
}

export function getErrorResData(error: unknown): GetErrorResDataReturn {
  if (
    error instanceof AxiosError ||
    (error as AxiosError)?.name == 'AxiosError'
  ) {
    return {
      is_axios_error: true,
      error: (error as AxiosError).response?.data,
    };
  }

  return { is_axios_error: false, error };
}

export function createCookieObj({
  enviroment,
  maxAge,
  is_clear_cookie = false,
}: {
  enviroment: string;
  maxAge?: number;
  is_clear_cookie?: boolean;
}) {
  const obj: CookieOptions = {
    httpOnly: true, // 🔒 Impede acesso via JavaScript (proteção XSS)
    secure: enviroment === 'production', // ⚡ Usa HTTPS em produção
    sameSite: enviroment === 'production' ? 'none' : 'lax', // Evita CSRF
    path: '/', // O token estará disponível em todas as rotas
  };

  if (!is_clear_cookie) {
    if (!maxAge) throw new Error('maxAge is not being set');
    obj.maxAge = maxAge;
  }

  return obj;
}
