import { clearTokenCookie } from '$lib/server/auth';
import { ok } from '$lib/server/api';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async (event) => {
  clearTokenCookie(event.cookies);
  return ok({ message: 'Вы вышли из системы' });
};
