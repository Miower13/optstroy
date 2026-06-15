import type { Prisma } from '@prisma/client';
import { ApiError, fail, ok, parseJson } from '$lib/server/api';
import { requireRoles } from '$lib/server/guards';
import { prisma } from '$lib/server/prisma';
import { materialSchema } from '$lib/server/validation';
import { writeFile } from 'fs/promises';
import path from 'path';
import type { RequestHandler } from './$types';

function getId(params: { id: string }) {
  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError('Некорректный идентификатор', 400);
  }
  return id;
}

/* =========================
   GET
========================= */

export const GET: RequestHandler = async ({ params }) => {
  try {
    const material = await prisma.material.findUnique({
      where: { id: getId(params) },
      include: { category: true, stock: true }
    });

    if (!material) {
      throw new ApiError('Материал не найден', 404);
    }

    return ok(material);
  } catch (error) {
    return fail(error);
  }
};

/* =========================
   PUT — редактирование
========================= */

export const PUT: RequestHandler = async (event) => {
  try {
    requireRoles(event, ['admin', 'manager']);

    const id = getId(event.params);
    const contentType = event.request.headers.get('content-type');

    let imageUrl: string | undefined;

    if (contentType?.includes('multipart/form-data')) {
      const formData = await event.request.formData();

      const file = formData.get('image') as File | null;

      if (file && file.size > 0) {
        const buffer = Buffer.from(await file.arrayBuffer());
        const filename = `${Date.now()}_${file.name}`;
        const uploadPath = path.join('static/uploads', filename);

        await writeFile(uploadPath, buffer);

        imageUrl = `/uploads/${filename}`;
      }

      const updated = await prisma.material.update({
        where: { id },
        data: {
          categoryId: Number(formData.get('category_id')),
          name: String(formData.get('name')),
          description: String(formData.get('description') ?? ''),
          unit: String(formData.get('unit')),
          price: Number(formData.get('price')),
          ...(imageUrl ? { imageUrl } : {})
        },
        include: { category: true, stock: true }
      });

      return ok(updated);
    }

    const body = await parseJson(event, materialSchema);

    const material = await prisma.material.update({
      where: { id },
      data: {
        categoryId: body.category_id,
        name: body.name,
        description: body.description,
        properties: body.properties as Prisma.InputJsonValue | undefined,
        unit: body.unit,
        price: body.price,
        imageUrl: body.image_url
      },
      include: { category: true, stock: true }
    });

    return ok(material);
  } catch (error) {
    return fail(error);
  }
};

/* =========================
   DELETE — мягкое ИЛИ полное
========================= */

export const DELETE: RequestHandler = async (event) => {
  try {
    requireRoles(event, ['admin']);

    const id = getId(event.params);
    const hard = event.url.searchParams.get('hard') === 'true';

    if (hard) {
      await prisma.material.delete({
        where: { id }
      });

      return ok({ success: true, type: 'hard' });
    }

    const material = await prisma.material.update({
      where: { id },
      data: { isActive: false }
    });

    return ok({ success: true, type: 'soft', material });
  } catch (error) {
    return fail(error);
  }
};

/* =========================
   PATCH — восстановление
========================= */

export const PATCH: RequestHandler = async (event) => {
  try {
    requireRoles(event, ['admin']);

    const material = await prisma.material.update({
      where: { id: getId(event.params) },
      data: { isActive: true }
    });

    return ok(material);
  } catch (error) {
    return fail(error);
  }
};