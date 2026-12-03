import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const code = fs.readFileSync('src/lib/quotationImageSharing.js', 'utf8');
const { copyOrDownloadQuotationImage } = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
const image = new Blob(['sample PNG'], { type: 'image/png' });
class ImageItem { constructor(data) { this.data = data; } }

test('image copy initiates immediately and writes image/png rather than text', async () => {
  let finish;
  const pending = new Promise(resolve => { finish = resolve; });
  let started = false;
  let downloaded = false;
  const result = copyOrDownloadQuotationImage(pending, 'quote.png', {
    ClipboardItem: ImageItem,
    clipboard: { write: async ([item]) => { started = true; assert.equal(await item.data['image/png'], image); } },
    download: () => { downloaded = true; },
  });
  assert.equal(started, true);
  finish(image);
  assert.equal(await result, 'copied');
  assert.equal(downloaded, false);
});

test('unsupported or blocked image clipboard downloads the same PNG', async () => {
  for (const clipboard of [null, { write: async () => { throw new Error('NotAllowedError'); } }]) {
    let captured;
    assert.equal(await copyOrDownloadQuotationImage(Promise.resolve(image), 'Cotizacion_1.png', {
      ClipboardItem: ImageItem, clipboard, download: (blob, filename) => { captured = { blob, filename }; },
    }), 'downloaded');
    assert.equal(captured.blob, image);
    assert.equal(captured.filename, 'Cotizacion_1.png');
  }
});

test('failed generation reports an error and never downloads a broken image', async () => {
  await assert.rejects(copyOrDownloadQuotationImage(Promise.reject(new Error('Image too large')), 'quote.png', {
    clipboard: null, download: () => { assert.fail('Must not download'); },
  }), /Image too large/);
});
