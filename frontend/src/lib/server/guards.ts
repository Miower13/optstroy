import { redirect, type RequestEvent } from '@sveltejs/kit';
import { ApiError } from './api';
import type { RoleName, SafeUser } from './types';

export function requireAuth(event: RequestEvent): SafeUser {
  if (!event.locals.user) {
    throw new ApiError('Требуется авторизация', 401);
  }

  return event.locals.user;
}

export function requireRoles(event: RequestEvent, roles: RoleName[]) {
  const user = requireAuth(event);

  if (!roles.includes(user.role)) {
    throw new ApiError('Недостаточно прав', 403);
  }

  return user;
}

export function requireClient(event: RequestEvent) {
  const user = requireRoles(event, ['client']);

  if (!user.clientId) {
    throw new ApiError('Профиль клиента не найден', 403);
  }

  return user;
}

export function requirePageRoles(user: SafeUser | null, roles: RoleName[]) {
  if (!user) {
    throw redirect(303, '/login');
  }

  if (!roles.includes(user.role)) {
    throw redirect(303, '/');
  }

  return user;
}
