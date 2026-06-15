import { ApiError, fail, ok, parseJson } from '$lib/server/api';
import { requireRoles } from '$lib/server/guards';
import { prisma } from '$lib/server/prisma';
import { increaseStock } from '$lib/server/stock';
import { arrivalSchema } from '$lib/server/validation';
import type { RequestHandler } from './$types';
import { json } from '@sveltejs/kit';

export const GET: RequestHandler = async (event) => {
  try {
    requireRoles(event, ['admin', 'manager']);

    const arrivals = await prisma.arrival.findMany({
      include: {
        employee: true,
        items: {
          include: {
            material: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return json({ data: arrivals });
  } catch (error) {
    return json({ error: 'Ошибка получения приходов' }, { status: 500 });
  }
};

export const POST: RequestHandler = async (event) => {
  try {
    const user = requireRoles(event, ['manager', 'admin']);
    if (!user.employeeId) {
      throw new ApiError('Профиль сотрудника не найден', 403);
    }

    const body = await parseJson(event, arrivalSchema);
    const arrival = await prisma.$transaction(async (tx) => {
      const created = await tx.arrival.create({
        data: {
          employeeId: user.employeeId!,
          documentInfo: body.document_info,
          supplier: body.supplier,
          items: {
            create: body.items.map((item) => ({
              materialId: item.material_id,
              quantity: item.quantity
            }))
          }
        },
        include: { items: { include: { material: true } } }
      });

      await increaseStock(
        tx,
        body.items.map((item) => ({ materialId: item.material_id, quantity: item.quantity }))
      );

      return created;
    });

    return ok(arrival, 201);
  } catch (error) {
    return fail(error);
  }
};
