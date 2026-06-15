import type { Handle } from '@sveltejs/kit';
import { TOKEN_COOKIE, verifyToken } from '$lib/server/auth';
import { getSafeUserById } from '$lib/server/users';

export const handle: Handle = async ({ event, resolve }) => {
  event.locals.user = null;
  event.locals.role = null;

  const origin = event.request.headers.get('origin');
  if (
    event.url.pathname.startsWith('/api/') &&
    origin &&
    origin !== event.url.origin &&
    !['GET', 'HEAD', 'OPTIONS'].includes(event.request.method)
  ) {
    return new Response(JSON.stringify({ error: 'Запросы с другого источника запрещены' }), {
      status: 403,
      headers: { 'content-type': 'application/json' }
    });
  }

  const token = event.cookies.get(TOKEN_COOKIE);
  if (token) {
    try {
      const payload = await verifyToken(token);
      const user = await getSafeUserById(payload.userId);
      event.locals.user = user;
      event.locals.role = user?.role ?? null;
    } catch {
      event.cookies.delete(TOKEN_COOKIE, { path: '/' });
    }
  }

  return resolve(event);
};
