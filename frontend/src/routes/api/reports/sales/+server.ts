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
    const clientId = Number(event.url.searchParams.get('client_id') ?? 0);

    const where = {
      ...(dateFrom ? { createdAt: { gte: new Date(dateFrom) } } : {}),
      ...(dateTo ? { createdAt: { lte: new Date(dateTo) } } : {}),
      ...(clientId > 0 ? { clientId } : {})
    };

    const [data, total] = await prisma.$transaction([
      prisma.order.findMany({
        where,
        include: {
          client: true,
          items: {
            include: { material: true }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.order.count({ where })
    ]);

    const format = event.url.searchParams.get('format');

if (format === 'pdf') {
  const columns = [
    { key: 'id', label: '№', width: 40 },
    { key: 'createdAt', label: 'Дата', width: 90 },
    { key: 'clientName', label: 'Клиент', width: 150 },
    { key: 'status', label: 'Статус', width: 90 },
    { key: 'totalAmount', label: 'Сумма (₽)', width: 90 }
  ];

  const formattedRows = data.map((order) => ({
    id: order.id,
    createdAt: order.createdAt,
    clientName:
      order.client.companyName ??
      order.client.contactPersonFio,
    status: order.status,
    totalAmount: Number(order.totalAmount)
  }));

  const pdfBuffer = await generateFormattedReportPDF(
    'Отчёт по продажам',
    columns,
    formattedRows
  );

  return new Response(new Uint8Array(pdfBuffer), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="sales_report.pdf"'
    }
  });
}

    return paginated(data, page, limit, total);
  } catch (error) {
    return fail(error);
  }
};