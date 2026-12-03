import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const quotationUrl = 'data:text/javascript;base64,' + Buffer.from(fs.readFileSync('src/lib/quotation.js', 'utf8')).toString('base64');
const imageSource = fs.readFileSync('src/lib/quotationImage.js', 'utf8').replace("'./quotation'", JSON.stringify(quotationUrl));
const { buildQuotationImageLayout, createQuotationImage } = await import('data:text/javascript;base64,' + Buffer.from(imageSource).toString('base64'));
const payload = {
  quoteNumber: 'COT-123', customer: 'Constructora Sur', rut: '12345678-5', sellerName: 'Franco Ruz',
  items: [{ sku: 'P1', name: 'Producto de prueba', quantity: 2, price: 1000, discount: 10 }],
  totals: { net: 1, tax: 1, total: 2 },
};

test('quotation image recomputes amounts and excludes blank draft rows', () => {
  const layout = buildQuotationImageLayout({ ...payload, items: [...payload.items, { sku: '', name: '', quantity: 0, price: '' }] });
  assert.deepEqual(layout.totals, { net: 1800, tax: 342, total: 2142 });
  assert.equal(layout.rows.length, 1);
  assert.equal(layout.columns.reduce((sum, col) => sum + col.width, 0), 912);
  assert.ok(layout.height > layout.rows[0].y + layout.rows[0].height);
});

test('quotation image wraps long fields and rows instead of cropping them', () => {
  const normal = buildQuotationImageLayout(payload);
  const longName = 'DESCRIPCION_EXTENSA_SIN_ESPACIOS_'.repeat(12);
  const extended = buildQuotationImageLayout({ ...payload, customer: 'Cliente '.repeat(35), notes: 'Observación '.repeat(100), items: [{ ...payload.items[0], name: longName }] });
  assert.ok(extended.height > normal.height);
  assert.equal(extended.rows[0].cells[1].join(''), longName);
  assert.ok(extended.clientFields[0].lines.length > 1);
  assert.ok(extended.notesLines.length > 1);
  assert.ok(extended.footerY > extended.summaryY + extended.summaryHeight);
});

test('quotation image rejects invalid rows and documents too long to share legibly', async () => {
  assert.throws(() => buildQuotationImageLayout({ ...payload, items: [] }), /producto/);
  assert.throws(() => buildQuotationImageLayout({ ...payload, items: [{ sku: 'P1', quantity: -1, price: 10 }] }), /cantidad positiva/);
  assert.throws(() => buildQuotationImageLayout({ ...payload, items: [...payload.items, { sku: '', name: '', price: 'invalid', quantity: 1 }] }), /Revisa/);
  assert.throws(() => buildQuotationImageLayout({ ...payload, quoteNumber: 'x/y' }), /número/);
  assert.throws(() => buildQuotationImageLayout({ ...payload, items: Array.from({ length: 151 }, () => payload.items[0]) }), /PDF/);
  assert.throws(() => buildQuotationImageLayout({ ...payload, notes: 'Muy largo '.repeat(5000) }), /PDF/);
  await assert.rejects(createQuotationImage(payload), /navegador/);
});
