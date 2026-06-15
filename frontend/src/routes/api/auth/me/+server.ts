import { fail, ok } from '$lib/server/api';
import { requireAuth } from '$lib/server/guards';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async (event) => {
  try {
    const user = requireAuth(event);
    return ok({ user });
  } catch (error) {
    return fail(error);
  }
};
