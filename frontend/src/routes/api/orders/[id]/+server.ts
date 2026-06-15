import { ApiError, fail, ok } from '$lib/server/api';
import { requireAuth } from '$lib/server/guards';
import { prisma } from '$lib/server/prisma';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async (event) => {
  try {
    const user = requireAuth(event);
    const id = Number(event.params.id);
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        client: true,
        manager: true,
        items: { include: { material: true } }
      }
    });

    if (!order) {
      throw new ApiError('Заказ не найден', 404);
    }

    if (user.role === 'client' && order.clientId !== user.clientId) {
      throw new ApiError('Недостаточно прав', 403);
    }

    return ok(order);
  } catch (error) {
    return fail(error);
  }
};
