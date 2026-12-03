export function quotationStorageKey(uid) {
  return `leker_saved_quotations_v2:${uid || 'guest'}`;
}

export function readStoredQuotes(storage, key) {
  const raw = storage.getItem(key);
  if (!raw) return {};
  const parsed = JSON.parse(raw);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('El archivo local de cotizaciones no es válido.');
  return parsed;
}

export function writeStoredQuote(storage, key, quote) {
  const all = readStoredQuotes(storage, key);
  const next = { ...all, [quote.quoteNumber]: quote };
  storage.setItem(key, JSON.stringify(next));
}

export function deleteStoredQuote(storage, key, number) {
  const all = readStoredQuotes(storage, key);
  delete all[number];
  storage.setItem(key, JSON.stringify(all));
}
