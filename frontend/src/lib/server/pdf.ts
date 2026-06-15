import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { Buffer } from 'buffer';

const fontRegular = path.resolve('static/fonts/Roboto-Regular.ttf');
const fontBold = path.resolve('static/fonts/Roboto-Bold.ttf');
const logoPath = path.resolve('static/logo.png');

export async function generateFormattedReportPDF(
  title: string,
  columns: { key: string; label: string; width: number }[],
  rows: any[]
): Promise<Buffer> {
  const doc = new PDFDocument({
    size: 'A4',
    margin: 40
  });

  const buffers: Buffer[] = [];
  doc.on('data', buffers.push.bind(buffers));

  doc.registerFont('Regular', fontRegular);
  doc.registerFont('Bold', fontBold);

  /* =========================
     ЛОГОТИП
  ========================= */

  if (fs.existsSync(logoPath)) {
    doc.image(logoPath, 40, 30, { width: 100 });
  }

  /* =========================
     ЗАГОЛОВОК
  ========================= */

  doc
    .font('Bold')
    .fontSize(18)
    .text(title, 0, 40, { align: 'center' });

  doc.moveDown(2);

  /* =========================
     ДАТА
  ========================= */

  doc
    .font('Regular')
    .fontSize(10)
    .text(
      `Дата формирования: ${new Date().toLocaleString('ru-RU')}`,
      { align: 'right' }
    );

  doc.moveDown(2);

  /* =========================
     ТАБЛИЦА
  ========================= */

  let y = doc.y;
  const startX = doc.page.margins.left;

  // Заголовки
  doc.font('Bold').fontSize(11);

  let currentX = startX;

  columns.forEach((col) => {
    doc.text(col.label, currentX, y, {
      width: col.width,
      align: 'left'
    });
    currentX += col.width;
  });

  y += 20;

  doc.moveTo(startX, y - 5)
     .lineTo(doc.page.width - doc.page.margins.right, y - 5)
     .stroke();

  /* =========================
     ДАННЫЕ
  ========================= */

  doc.font('Regular').fontSize(10);

  rows.forEach((row) => {
    currentX = startX;

    columns.forEach((col) => {
      let value = row[col.key];

      if (value instanceof Date) {
        value = new Date(value).toLocaleDateString('ru-RU');
      }

      if (typeof value === 'number') {
        value = value.toLocaleString('ru-RU');
      }

      if (!value) value = '';

      doc.text(String(value), currentX, y, {
        width: col.width,
        align: 'left'
      });

      currentX += col.width;
    });

    y += 20;

    if (y > doc.page.height - 80) {
      doc.addPage();
      y = 50;
    }
  });

  /* =========================
     ПОДПИСЬ
  ========================= */

  doc.moveDown(3);

  doc
    .font('Regular')
    .fontSize(9)
    .text(
      'Отчёт сформирован автоматически системой "ОптСтрой".',
      { align: 'center' }
    );

  /* =========================
     НУМЕРАЦИЯ СТРАНИЦ
  ========================= */

  const pageCount = doc.bufferedPageRange().count;

  for (let i = 0; i < pageCount; i++) {
    doc.switchToPage(i);
    doc
      .fontSize(8)
      .text(
        `Страница ${i + 1} из ${pageCount}`,
        0,
        doc.page.height - 30,
        { align: 'center' }
      );
  }

  doc.end();

  return new Promise((resolve) => {
    doc.on('end', () => resolve(Buffer.concat(buffers)));
  });
}