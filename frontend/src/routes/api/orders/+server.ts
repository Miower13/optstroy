import { ApiError, fail, ok, paginated, parseJson, parsePagination } from '$lib/server/api';
import { requireAuth, requireClient } from '$lib/server/guards';
import { prisma } from '$lib/server/prisma';
import { orderCreateSchema } from '$lib/server/validation';
import type { Prisma } from '@prisma/client';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async (event) => {
  try {
    const user = requireAuth(event);
    const { page, limit, skip } = parsePagination(event.url);
    const where: Prisma.OrderWhereInput = user.role === 'client' ? { clientId: user.clientId ?? -1 } : {};
    const [data, total] = await prisma.$transaction([
      prisma.order.findMany({
        where,
        include: {
          client: true,
          manager: true,
          items: { include: { material: true } }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.order.count({ where })
    ]);

    return paginated(data, page, limit, total);
  } catch (error) {
    return fail(error);
  }
};

export const POST: RequestHandler = async (event) => {
  try {
    const user = requireClient(event);
    const body = await parseJson(event, orderCreateSchema);
    const materialIds = body.items.map((item) => item.material_id);
    const materials = await prisma.material.findMany({
      where: { id: { in: materialIds }, isActive: true },
      include: { stock: true }
    });

    if (materials.length !== new Set(materialIds).size) {
      throw new ApiError('Один или несколько материалов не найдены', 404);
    }

    const materialById = new Map(materials.map((material) => [material.id, material]));
    let total = 0;
    const items = body.items.map((item) => {
      const material = materialById.get(item.material_id);
      if (!material) throw new ApiError('Материал не найден', 404);
      const price = Number(material.price);
      const sum = price * item.quantity;
      total += sum;
      return {
        materialId: item.material_id,
        quantity: item.quantity,
        priceAtMoment: price,
        sumAtMoment: sum
      };
    });

    const order = await prisma.order.create({
      data: {
        clientId: user.clientId!,
        totalAmount: total,
        items: { create: items }
      },
      include: { items: { include: { material: true } } }
    });

    return ok(order, 201);
  } catch (error) {
    return fail(error);
  }
};
