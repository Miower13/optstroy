import { fail, paginated, parsePagination } from '$lib/server/api';
import { requireRoles } from '$lib/server/guards';
import { prisma } from '$lib/server/prisma';
import type { RequestHandler } from './$types';
import { generateTablePDF } from '$lib/server/pdf';

export const GET: RequestHandler = async (event) => {
  try {
    requireRoles(event, ['admin']);

    const { page, limit, skip } = parsePagination(event.url);

    const [data, total] = await prisma.$transaction([
      prisma.employee.findMany({
        include: {
          orders: true,
          arrivals: true
        },
        orderBy: { fio: 'asc' },
        skip,
        take: limit
      }),
      prisma.employee.count()
    ]);

        const format = event.url.searchParams.get('format');

    if (format === 'pdf') {
  const pdfBuffer = await generateTablePDF('Отчет по сотрудникам', data);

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