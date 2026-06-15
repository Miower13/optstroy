import { fail, ok, parseJson } from '$lib/server/api';
import { requireRoles } from '$lib/server/guards';
import { prisma } from '$lib/server/prisma';
import { activeSchema } from '$lib/server/validation';
import type { RequestHandler } from './$types';

export const PUT: RequestHandler = async (event) => {
  try {
    requireRoles(event, ['admin']);
    const body = await parseJson(event, activeSchema);
    const user = await prisma.user.update({
      where: { id: Number(event.params.id) },
      data: { isActive: body.is_active },
      include: { role: true }
    });

    return ok({ id: user.id, email: user.email, is_active: user.isActive, role: user.role.name });
  } catch (error) {
    return fail(error);
  }
};
