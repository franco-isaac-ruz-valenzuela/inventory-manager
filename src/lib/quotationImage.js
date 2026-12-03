import { quotationLineTotals, quotationTotals, validateQuoteNumber } from './quotation';

const WIDTH = 1000;
const MARGIN = 44;
const CONTENT = WIDTH - MARGIN * 2;
const MAX_HEIGHT = 4000;
const FONT = 'Arial, Helvetica, sans-serif';
const clp = value => `$${new Intl.NumberFormat('es-CL', { maximumFractionDigits: 0 }).format(value)}`;
const clean = value => String(value ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim();

function wrapText(value, width, size, measure, bold = false) {
  const result = [];
  const paragraphs = clean(value).split(/\r?\n/);
  for (const paragraph of paragraphs) {
    let line = '';
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (measure(next, size, bold) <= width) { line = next; continue; }
      if (line) { result.push(line); line = ''; }
      if (measure(word, size, bold) <= width) { line = word; continue; }
      // Long SKUs and email addresses must wrap as well as normal sentences.
      for (const character of Array.from(word)) {
        if (line && measure(line + character, size, bold) > width) {
          result.push(line); line = '';
        }
        line += character;
      }
    }
    result.push(line);
  }
  return result.length ? result : [''];
}

/** Pure layout preparation also allows financial and overflow checks without a browser. */
export function buildQuotationImageLayout(payload, measure = (text, size) => Array.from(text).length * size * 0.56) {
  const quoteNumber = validateQuoteNumber(payload.quoteNumber);
  const items = (payload.items || []).filter(item => clean(item.sku) || clean(item.name) || (clean(item.price) !== '' && Number(item.price) !== 0));
  if (items.length > 150) throw new Error('La cotización es demasiado extensa para una imagen. Usa Imprimir / PDF.');
  const totals = quotationTotals(items);
  const columns = [
    { title: 'CÓDIGO', key: 'sku', width: 112 },
    { title: 'DESCRIPCIÓN', key: 'name', width: 318 },
    { title: 'CANT.', key: 'quantity', width: 82 },
    { title: 'PRECIO NETO', key: 'price', width: 132 },
    { title: 'DCTO.', key: 'discount', width: 78 },
    { title: 'NETO', key: 'net', width: CONTENT - 722 },
  ];
  const numberLines = wrapText(`N° ${quoteNumber}`, 280, 20, measure, true);
  const sellerLines = wrapText(clean(payload.sellerName) || '—', 280, 15, measure, true);
  const dateLines = wrapText(clean(payload.quoteDate) || '—', 280, 14, measure);
  const headerHeight = Math.max(130, 32 + numberLines.length * 25 + dateLines.length * 20 + sellerLines.length * 20);
  let y = MARGIN + headerHeight + 28;
  const clientFields = [
    ['CLIENTE', payload.customer || '—'], ['RUT', payload.rut || '—'],
    ['GIRO', payload.activities], ['CIUDAD', payload.city], ['TELÉFONO', payload.phone], ['CORREO', payload.email],
  ].filter(([, value]) => clean(value)).map(([label, value]) => {
    const lines = wrapText(value, CONTENT - 116, 15, measure);
    const field = { label, lines, y, height: lines.length * 21 + 10 };
    y += field.height;
    return field;
  });
  const tableY = y + 22;
  y = tableY + 39;
  const rows = items.map(item => {
    const line = quotationLineTotals(item);
    const values = {
      sku: clean(item.sku) || '—', name: clean(item.name) || '—',
      quantity: new Intl.NumberFormat('es-CL', { maximumFractionDigits: 2 }).format(Number(String(item.quantity).replace(',', '.'))),
      price: clp(Number(item.price)), discount: `${line.discountPct}%`, net: clp(line.net),
    };
    const cells = columns.map(column => wrapText(values[column.key], column.width - 20, 14, measure, column.key === 'net'));
    const height = Math.max(48, Math.max(...cells.map(lines => lines.length)) * 20 + 24);
    const row = { y, height, cells };
    y += height;
    return row;
  });
  const notesLines = clean(payload.notes) ? wrapText(payload.notes, CONTENT - 335, 14, measure) : [];
  const validityLines = wrapText(`Presupuesto válido por ${clean(payload.validityDays) || '03'} días.`, CONTENT - 335, 14, measure);
  const summaryY = y + 30;
  const summaryHeight = Math.max(146, (notesLines.length + validityLines.length) * 20 + (notesLines.length ? 48 : 8));
  y = summaryY + summaryHeight + 24;
  const contactText = [payload.contactPhone, payload.contactEmail, payload.contactWeb, payload.contactAddress].map(clean).filter(Boolean);
  const contacts = contactText.flatMap(value => wrapText(value, CONTENT, 13, measure));
  const footerY = y;
  const height = footerY + Math.max(1, contacts.length) * 19 + MARGIN;
  if (height > MAX_HEIGHT) throw new Error('La cotización es demasiado extensa para una imagen legible. Usa Imprimir / PDF.');
  return { width: WIDTH, height, quoteNumber, totals, columns, numberLines, sellerLines, dateLines, headerHeight, clientFields, tableY, rows, notesLines, validityLines, summaryY, summaryHeight, footerY, contacts };
}

function drawBrand(ctx, x, y) {
  ctx.save();
  ctx.textBaseline = 'alphabetic';
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#64748b';
  ctx.beginPath(); ctx.moveTo(x, y + 24); ctx.lineTo(x + 47, y); ctx.lineTo(x + 94, y + 24); ctx.stroke();
  ctx.strokeStyle = '#b91c1c';
  ctx.beginPath(); ctx.moveTo(x + 47, y); ctx.lineTo(x + 94, y + 24); ctx.lineTo(x + 94, y + 39); ctx.moveTo(x + 88, y + 24); ctx.lineTo(x + 120, y + 7); ctx.lineTo(x + 153, y + 24); ctx.lineTo(x + 153, y + 39); ctx.stroke();
  ctx.fillStyle = '#172033'; ctx.font = `700 25px ${FONT}`;
  ctx.fillText('TODO TECHO', x, y + 77);
  const colors = ['#facc15', '#eab308', '#38bdf8', '#1d4ed8'];
  for (let row = 0; row < 4; row++) for (let col = 0; col < 3; col++) {
    ctx.fillStyle = colors[Math.min(3, Math.floor((row + col) / 2))];
    ctx.beginPath(); ctx.arc(x + 298 + col * 10 + row * 4, y + 22 + row * 10 - col * 3, 3.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#1e3a8a'; ctx.font = `700 33px ${FONT}`; ctx.fillText('LEKER', x + 344, y + 45);
  ctx.fillStyle = '#475569'; ctx.font = `700 10px ${FONT}`; ctx.fillText('POLICARBONATO', x + 345, y + 62);
  ctx.fillStyle = '#be123c'; ctx.font = `12px ${FONT}`; ctx.fillText('Especialistas en Policarbonato', x + 285, y + 88);
  ctx.restore();
}

/** Creates the image entirely in the browser; it sends no client or quotation data elsewhere. */
export async function createQuotationImage(payload) {
  if (typeof document === 'undefined') throw new Error('La imagen debe generarse desde el navegador.');
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Este navegador no permite generar imágenes. Usa Imprimir / PDF.');
  const measure = (text, size, bold = false) => {
    context.font = `${bold ? '700 ' : ''}${size}px ${FONT}`;
    return context.measureText(text).width;
  };
  const layout = buildQuotationImageLayout(payload, measure);
  const scale = 2;
  canvas.width = layout.width * scale;
  canvas.height = Math.ceil(layout.height * scale);
  context.scale(scale, scale);
  context.fillStyle = '#ffffff'; context.fillRect(0, 0, layout.width, layout.height);
  context.textBaseline = 'top';
  const text = (value, x, y, size = 14, color = '#172033', bold = false, align = 'left') => {
    context.font = `${bold ? '700 ' : ''}${size}px ${FONT}`;
    context.fillStyle = color; context.textAlign = align; context.fillText(value, x, y); context.textAlign = 'left';
  };
  const lines = (values, x, y, size, color, bold = false, leading = 20, align = 'left') => values.forEach((value, index) => text(value, x, y + index * leading, size, color, bold, align));
  const amount = (value, y, size, color) => {
    const label = clp(value);
    while (size > 12 && measure(label, size, true) > 174) size -= 1;
    text(label, WIDTH - MARGIN - 18, y, size, color, true, 'right');
  };
  const rule = y => { context.strokeStyle = '#dbe2ea'; context.lineWidth = 1; context.beginPath(); context.moveTo(MARGIN, y); context.lineTo(WIDTH - MARGIN, y); context.stroke(); };
  drawBrand(context, MARGIN, MARGIN + 3);
  text(`RUT: ${clean(payload.companyRut)}`, MARGIN, MARGIN + 107, 13, '#475569');
  let metaY = MARGIN + 2;
  lines(layout.numberLines, WIDTH - MARGIN, metaY, 20, '#1e3a8a', true, 25, 'right');
  metaY += layout.numberLines.length * 25 + 10;
  lines(layout.dateLines, WIDTH - MARGIN, metaY, 14, '#475569', false, 20, 'right');
  metaY += layout.dateLines.length * 20 + 12;
  lines(layout.sellerLines, WIDTH - MARGIN, metaY, 15, '#0369a1', true, 20, 'right');
  rule(MARGIN + layout.headerHeight);
  for (const field of layout.clientFields) {
    text(field.label, MARGIN, field.y + 1, 11, '#64748b', true);
    lines(field.lines, MARGIN + 116, field.y, 15, '#172033', false, 21);
  }
  context.fillStyle = '#1e3a8a'; context.fillRect(MARGIN, layout.tableY, CONTENT, 39);
  let x = MARGIN;
  layout.columns.forEach(column => { text(column.title, column.key === 'sku' || column.key === 'name' ? x + 10 : x + column.width - 10, layout.tableY + 13, 10, '#ffffff', true, column.key === 'sku' || column.key === 'name' ? 'left' : 'right'); x += column.width; });
  layout.rows.forEach((row, index) => {
    if (index % 2 === 0) { context.fillStyle = '#f4f7fb'; context.fillRect(MARGIN, row.y, CONTENT, row.height); }
    let cellX = MARGIN;
    layout.columns.forEach((column, col) => {
      const numeric = col >= 2;
      lines(row.cells[col], numeric ? cellX + column.width - 10 : cellX + 10, row.y + 12, 14, '#172033', column.key === 'net', 20, numeric ? 'right' : 'left');
      cellX += column.width;
    });
    rule(row.y + row.height);
  });
  let noteY = layout.summaryY;
  if (layout.notesLines.length) {
    text('OBSERVACIONES', MARGIN, noteY, 11, '#64748b', true); noteY += 24;
    lines(layout.notesLines, MARGIN, noteY, 14, '#475569'); noteY += layout.notesLines.length * 20 + 12;
  }
  lines(layout.validityLines, MARGIN, noteY, 14, '#475569');
  const summaryX = WIDTH - MARGIN - 285;
  context.fillStyle = '#f1f5f9'; context.fillRect(summaryX, layout.summaryY, 285, 138);
  text('NETO', summaryX + 18, layout.summaryY + 17, 12, '#475569', true);
  amount(layout.totals.net, layout.summaryY + 15, 17, '#172033');
  text('IVA (19%)', summaryX + 18, layout.summaryY + 54, 12, '#475569', true);
  amount(layout.totals.tax, layout.summaryY + 52, 17, '#172033');
  context.fillStyle = '#1e3a8a'; context.fillRect(summaryX, layout.summaryY + 88, 285, 50);
  text('TOTAL', summaryX + 18, layout.summaryY + 105, 13, '#ffffff', true);
  amount(layout.totals.total, layout.summaryY + 102, 21, '#ffffff');
  rule(layout.footerY - 14);
  lines(layout.contacts, MARGIN, layout.footerY, 13, '#64748b', false, 19);
  try {
    return await new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('No se pudo generar la imagen. Usa Imprimir / PDF.')), 'image/png'));
  } finally {
    // Release the large backing buffer once the PNG exists.
    canvas.width = 0; canvas.height = 0;
  }
}
