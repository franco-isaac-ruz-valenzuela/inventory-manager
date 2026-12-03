export function downloadQuotationImage(blob, filename) {
  if (!blob || blob.type !== 'image/png' || !blob.size) throw new Error('No se pudo generar la imagen de la cotización.');
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Keep the URL available while the browser starts the download.
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

export async function copyOrDownloadQuotationImage(imagePromise, filename, environment = {}) {
  const clipboard = environment.clipboard === undefined ? globalThis.navigator?.clipboard : environment.clipboard;
  const Item = environment.ClipboardItem === undefined ? globalThis.ClipboardItem : environment.ClipboardItem;
  const download = environment.download || downloadQuotationImage;
  const png = Promise.resolve(imagePromise);
  if (clipboard?.write && Item) {
    try {
      // Start the write in the click handler, while user activation is still available.
      await clipboard.write([new Item({ 'image/png': png })]);
      return 'copied';
    } catch { /* A blocked image clipboard falls back to a PNG download. */ }
  }
  const blob = await png;
  download(blob, filename);
  return 'downloaded';
}
