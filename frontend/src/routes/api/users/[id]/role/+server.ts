import { ApiError, fail, ok, parseJson } from '$lib/server/api';
import { requireRoles } from '$lib/server/guards';
import { prisma } from '$lib/server/prisma';
import { roleSchema } from '$lib/server/validation';
import type { RequestHandler } from './$types';

export const PUT: RequestHandler = async (event) => {
  try {
    requireRoles(event, ['admin']);
    const body = await parseJson(event, roleSchema);
    const role = await prisma.role.findUnique({ where: { name: body.role } });

    if (!role) {
      throw new ApiError('Роль не найдена', 404);
    }

    const user = await prisma.user.update({
      where: { id: Number(event.params.id) },
      data: { roleId: role.id },
      include: { role: true }
    });

    return ok({ id: user.id, email: user.email, role: user.role.name });
  } catch (error) {
    return fail(error);
  }
};
