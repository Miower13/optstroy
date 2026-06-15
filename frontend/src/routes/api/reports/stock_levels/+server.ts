import { fail, paginated, parsePagination } from '$lib/server/api';
import { requireRoles } from '$lib/server/guards';
import { prisma } from '$lib/server/prisma';
import type { RequestHandler } from './$types';
import type { Prisma } from '@prisma/client';
import { generateTablePDF } from '$lib/server/pdf';

export const GET: RequestHandler = async (event) => {
  try {
    requireRoles(event, ['admin']);

    const { page, limit, skip } = parsePagination(event.url);

    const threshold = event.url.searchParams.get('threshold');
    const search = event.url.searchParams.get('search');

    const where: Prisma.StockWhereInput = {
      ...(threshold ? { quantity: { lt: Number(threshold) } } : {}),
      ...(search
        ? {
            material: {
              name: {
                contains: search,
                mode: 'insensitive'
              }
            }
          }
        : {})
    };

    const [data, total] = await prisma.$transaction([
      prisma.stock.findMany({
        where,
        include: {
          material: {
            include: { category: true }
          }
        },
        orderBy: { quantity: 'asc' },
        skip,
        take: limit
      }),
      prisma.stock.count({ where })
    ]);

        const format = event.url.searchParams.get('format');
    
        if (format === 'pdf') {
      const pdfBuffer = await generateTablePDF('Отчет по остаткам', data);
    
return new Response(new Uint8Array(pdfBuffer), {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': 'attachment; filename="sales.pdf"'
        }
      });
    }

    return paginated(data, page, limit, total);
  } catch (error) {
    return fail(error);
  }
};