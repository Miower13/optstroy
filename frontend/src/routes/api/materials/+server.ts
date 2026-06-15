import { fail, ok, paginated, parseJson, parsePagination, ApiError } from '$lib/server/api';
import { requireRoles } from '$lib/server/guards';
import { prisma } from '$lib/server/prisma';
import { materialSchema } from '$lib/server/validation';
import type { Prisma } from '@prisma/client';
import type { RequestHandler } from './$types';
import { writeFile } from 'fs/promises';
import path from 'path';

/* =========================
   GET — список товаров
========================= */

export const GET: RequestHandler = async ({ url }) => {
  try {
    const { page, limit, skip } = parsePagination(url);

    const search = url.searchParams.get('search')?.trim();
    const categoryId = Number(url.searchParams.get('category_id') ?? 0);
    const showHidden = url.searchParams.get('show_hidden') === 'true';

    const where: Prisma.MaterialWhereInput = {
      ...(showHidden ? {} : { isActive: true }),
      ...(search ? { name: { contains: search, mode: 'insensitive' } } : {}),
      ...(categoryId > 0 ? { categoryId } : {})
    };

    const [data, total] = await prisma.$transaction([
      prisma.material.findMany({
        where,
        include: { category: true, stock: true },
        orderBy: { name: 'asc' },
        skip,
        take: limit
      }),
      prisma.material.count({ where })
    ]);

    return paginated(data, page, limit, total);
  } catch (error) {
    return fail(error);
  }
};


export const POST: RequestHandler = async (event) => {
  try {
    requireRoles(event, ['admin', 'manager']);

    const contentType = event.request.headers.get('content-type');
    let imageUrl: string | null = null;
    let body: any;

    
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

      body = {
        category_id: Number(formData.get('category_id')),
        name: String(formData.get('name')),
        description: String(formData.get('description') ?? ''),
        unit: String(formData.get('unit')),
        price: Number(formData.get('price')),
        image_url: imageUrl
      };
    } else {
      
      body = await parseJson(event, materialSchema);
    }

    const category = await prisma.category.findUnique({
      where: { id: body.category_id }
    });

    if (!category) {
      throw new ApiError('Категория не найдена', 404);
    }

    const material = await prisma.material.create({
      data: {
        categoryId: body.category_id,
        name: body.name,
        description: body.description,
        properties: body.properties as Prisma.InputJsonValue | undefined,
        unit: body.unit,
        price: body.price,
        imageUrl: body.image_url ?? imageUrl,
        isActive: true,
        stock: {
          create: { quantity: 0 }
        }
      },
      include: { stock: true, category: true }
    });

    return ok(material, 201);
  } catch (error) {
    return fail(error);
  }
};