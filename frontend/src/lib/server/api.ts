import { json, type RequestEvent } from '@sveltejs/kit';
import { ZodError, type ZodSchema } from 'zod';
import type { Pagination } from './types';

export class ApiError extends Error {
  constructor(
    message: string,
    public status = 400
  ) {
    super(message);
  }
}

export function ok(data: unknown, status = 200) {
  return json(data, { status });
}

export function fail(error: unknown) {
  if (error instanceof ApiError) {
    return json({ error: error.message }, { status: error.status });
  }

  if (error instanceof ZodError) {
    return json({ error: 'Переданы некорректные данные' }, { status: 400 });
  }

  console.error(error);
  return json({ error: 'Внутренняя ошибка сервера' }, { status: 500 });
}

export async function parseJson<T>(event: RequestEvent, schema: ZodSchema<T>) {
  let body: unknown;

  try {
    body = await event.request.json();
  } catch {
    throw new ApiError('Тело запроса должно быть JSON', 400);
  }

  return schema.parse(body);
}

export function parsePagination(url: URL) {
  const page = Math.max(Number(url.searchParams.get('page') ?? 1), 1);
  const limit = Math.min(Math.max(Number(url.searchParams.get('limit') ?? 12), 1), 100);
  return {
    page,
    limit,
    skip: (page - 1) * limit
  };
}

export function paginated<T>(data: T[], page: number, limit: number, total: number) {
  const pagination: Pagination = {
    page,
    limit,
    total,
    total_pages: Math.ceil(total / limit)
  };

  return ok({ data, pagination });
}
