import bcrypt from 'bcryptjs';
import { ApiError, fail, ok, parseJson } from '$lib/server/api';
import { createToken, setTokenCookie } from '$lib/server/auth';
import { checkAuthRateLimit } from '$lib/server/rate-limit';
import { prisma } from '$lib/server/prisma';
import { registerSchema } from '$lib/server/validation';
import { toSafeUser } from '$lib/server/users';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async (event) => {
  try {
    checkAuthRateLimit(event.getClientAddress());
    const body = await parseJson(event, registerSchema);
    const exists = await prisma.user.findUnique({ where: { email: body.email } });

    if (exists) {
      throw new ApiError('Пользователь с такой почтой уже существует', 400);
    }

    const role = await prisma.role.findUnique({ where: { name: 'client' } });
    if (!role) {
      throw new ApiError('Роль клиента не найдена', 500);
    }

    const user = await prisma.user.create({
      data: {
        email: body.email,
        passwordHash: await bcrypt.hash(body.password, 12),
        roleId: role.id,
        client: {
          create: {
            contactPersonFio: body.contact_person_fio,
            companyName: body.company_name,
            phone: body.phone,
            deliveryAddress: body.delivery_address
          }
        }
      },
      include: { role: true, client: true, employee: true }
    });

    const safeUser = toSafeUser(user);
    const token = await createToken(safeUser);
    setTokenCookie(event.cookies, token);

    return ok({ token, user: safeUser }, 201);
  } catch (error) {
    return fail(error);
  }
};
