// Display settings are independent of the stored amount and timestamp.
const { locale = 'en-GB', timeZone, currency = 'toman' } = window.SITE ?? {};
const numberFormat = new Intl.NumberFormat(locale, { numberingSystem: 'latn' });
const dateFormat = new Intl.DateTimeFormat(locale, {
  calendar: 'gregory',
  numberingSystem: 'latn',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: timeZone ?? undefined,
});

/** Accept Arabic-Indic and Eastern Arabic-Indic digits in pasted input. */
export function normalizeDigits(value) {
  return String(value ?? '').replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (digit) => String(digit.charCodeAt(0) & 0x0f));
}

export function formatNumber(n) {
  return numberFormat.format(n);
}

export function formatWatchCount(n) {
  return `${formatNumber(n)} ${n === 1 ? 'watch' : 'watches'}`;
}

export function formatToman(n) {
  return `${formatNumber(n)} ${currency}`;
}

/** Parse a whole amount with optional grouping separators. */
export function parseAmount(value) {
  const digits = normalizeDigits(value).replace(/[,\s\u066c]/g, '');
  return /^\d+$/.test(digits) ? Number(digits) : null;
}

export function formatDate(ts) {
  return dateFormat.format(new Date(ts));
}

export function maskPhone(phone) {
  const p = String(phone || '');
  return p.length >= 11 ? `${p.slice(0, 4)}***${p.slice(-4)}` : p;
}
