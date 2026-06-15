import { fail, paginated, parsePagination } from '$lib/server/api';
import { requireRoles } from '$lib/server/guards';
import { prisma } from '$lib/server/prisma';
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

/* ================================
   GET — список пользователей
================================ */

export const GET: RequestHandler = async (event) => {
  try {
    requireRoles(event, ['admin']);

    const { page, limit, skip } = parsePagination(event.url);

    const [data, total] = await prisma.$transaction([
      prisma.user.findMany({
        include: { role: true, client: true, employee: true },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.user.count()
    ]);

    return paginated(
      data.map((user) => ({
        id: user.id,
        email: user.email,
        is_active: user.isActive,
        role: user.role.name,

        fio:
          user.client?.contactPersonFio ??
          user.employee?.fio ??
          null,

        company_name: user.client?.companyName ?? null,
        phone: user.client?.phone ?? null,
        delivery_address: user.client?.deliveryAddress ?? null,

        created_at: user.createdAt
      })),
      page,
      limit,
      total
    );
  } catch (error) {
    return fail(error);
  }
};

/* ================================
   PUT — inline редактирование клиента
================================ */

export const PUT: RequestHandler = async (event) => {
  try {
    requireRoles(event, ['admin']);

    const body = await event.request.json();
    const id = Number(body.id);

    if (!id) {
      return json({ error: 'Некорректный ID пользователя' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id },
      include: { client: true, role: true }
    });

    if (!user) {
      return json({ error: 'Пользователь не найден' }, { status: 404 });
    }

    if (user.role.name !== 'client' || !user.client) {
      return json(
        { error: 'Редактирование доступно только для клиента' },
        { status: 400 }
      );
    }

    await prisma.client.update({
      where: { userId: id },
      data: {
        companyName: body.company_name,
        contactPersonFio: body.fio,
        phone: body.phone,
        deliveryAddress: body.delivery_address
      }
    });

    return json({ success: true });
  } catch (error) {
    return json({ error: 'Ошибка обновления данных' }, { status: 500 });
  }
};