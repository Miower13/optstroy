import { fail, paginated, parsePagination } from '$lib/server/api';
import { requireRoles } from '$lib/server/guards';
import { prisma } from '$lib/server/prisma';
import type { RequestHandler } from './$types';
import { generateFormattedReportPDF } from '$lib/server/pdf';

export const GET: RequestHandler = async (event) => {
  try {
    requireRoles(event, ['admin']);

    const { page, limit, skip } = parsePagination(event.url);
    const dateFrom = event.url.searchParams.get('date_from');
    const dateTo = event.url.searchParams.get('date_to');
    const format = event.url.searchParams.get('format');

    const where = {
      ...(dateFrom ? { createdAt: { gte: new Date(dateFrom) } } : {}),
      ...(dateTo ? { createdAt: { lte: new Date(dateTo) } } : {})
    };

    const [data, total] = await prisma.$transaction([
      prisma.arrival.findMany({
        where,
        include: {
          employee: true,
          items: {
            include: { material: true }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.arrival.count({ where })
    ]);

if (format === 'pdf') {
  const columns = [
    { key: 'id', label: '№', width: 40 },
    { key: 'createdAt', label: 'Дата', width: 90 },
    { key: 'employeeName', label: 'Сотрудник', width: 150 },
    { key: 'documentInfo', label: 'Документ', width: 120 },
    { key: 'supplier', label: 'Поставщик', width: 120 }
  ];

  const formattedRows = data.map((arrival) => ({
    id: arrival.id,
    createdAt: arrival.createdAt,
    employeeName: arrival.employee.fio,
    documentInfo: arrival.documentInfo ?? '',
    supplier: arrival.supplier ?? ''
  }));

  const pdfBuffer = await generateFormattedReportPDF(
    'Отчёт по поступлениям',
    columns,
    formattedRows
  );

  return new Response(new Uint8Array(pdfBuffer), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="arrivals_report.pdf"'
    }
  });
}

    return paginated(data, page, limit, total);
  } catch (error) {
    return fail(error);
  }
};