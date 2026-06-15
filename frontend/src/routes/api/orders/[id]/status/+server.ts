import { ApiError, fail, ok, parseJson } from '$lib/server/api';
import { requireRoles } from '$lib/server/guards';
import { prisma } from '$lib/server/prisma';
import { decreaseStock } from '$lib/server/stock';
import { statusSchema } from '$lib/server/validation';
import type { RequestHandler } from './$types';

const shippedStatuses = new Set(['отгружен', 'завершен']);

export const PUT: RequestHandler = async (event) => {
  try {
    const user = requireRoles(event, ['manager', 'admin']);
    const id = Number(event.params.id);
    const body = await parseJson(event, statusSchema);

    const order = await prisma.$transaction(async (tx) => {
      const current = await tx.order.findUnique({
        where: { id },
        include: { items: true }
      });

      if (!current) {
        throw new ApiError('Заказ не найден', 404);
      }

      if (shippedStatuses.has(body.status) && !shippedStatuses.has(current.status)) {
        await decreaseStock(
          tx,
          current.items.map((item) => ({ materialId: item.materialId, quantity: item.quantity }))
        );
      }

      return tx.order.update({
        where: { id },
        data: {
          status: body.status,
          managerId: user.employeeId ?? current.managerId
        },
        include: { items: { include: { material: true } }, client: true, manager: true }
      });
    });

    return ok(order);
  } catch (error) {
    return fail(error);
  }
};
