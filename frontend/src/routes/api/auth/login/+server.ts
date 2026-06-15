import bcrypt from 'bcryptjs';
import { fail, ok, parseJson, ApiError } from '$lib/server/api';
import { createToken, setTokenCookie } from '$lib/server/auth';
import { checkAuthRateLimit } from '$lib/server/rate-limit';
import { prisma } from '$lib/server/prisma';
import { loginSchema } from '$lib/server/validation';
import { toSafeUser } from '$lib/server/users';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async (event) => {
  try {
    checkAuthRateLimit(event.getClientAddress());
    const body = await parseJson(event, loginSchema);
    const user = await prisma.user.findUnique({
      where: { email: body.email },
      include: { role: true, client: true, employee: true }
    });

    if (!user || !user.isActive || !(await bcrypt.compare(body.password, user.passwordHash))) {
      throw new ApiError('Неверная почта или пароль', 401);
    }

    const safeUser = toSafeUser(user);
    const token = await createToken(safeUser);
    setTokenCookie(event.cookies, token);

    return ok({ token, user: safeUser });
  } catch (error) {
    return fail(error);
  }
};
