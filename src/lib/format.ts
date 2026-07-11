export type Currency = 'Gs' | 'USD';

export function fmt(n: number, cur: Currency): string {
  if (cur === 'USD') {
    return 'US$ ' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  return '₲ ' + Math.round(n).toLocaleString('es-PY');
}

/** Parse a guaraní amount typed by the user (digits with optional dots) to a number. */
export function parseGs(s: string): number {
  const n = parseInt(s.replace(/\D/g, ''), 10);
  return Number.isNaN(n) ? 0 : n;
}

/** Parse a USD amount (allows decimal point or comma). */
export function parseUsd(s: string): number {
  const n = parseFloat(s.replace(/[^\d.,]/g, '').replace(',', '.'));
  return Number.isNaN(n) ? 0 : n;
}

/** Re-format the raw input of a Gs amount with thousand separators as the user types. */
export function fmtInputGs(s: string): string {
  const n = parseGs(s);
  return n ? n.toLocaleString('es-PY') : '';
}

const MESES_CORTO = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MESES_LARGO = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

/** "Hoy · 14:20" / "Ayer · 18:42" / "08 jul" */
export function fmtWhen(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  const hm = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  if (d.toDateString() === now.toDateString()) return 'Hoy · ' + hm;
  const yest = new Date(now);
  yest.setDate(now.getDate() - 1);
  if (d.toDateString() === yest.toDateString()) return 'Ayer · ' + hm;
  return String(d.getDate()).padStart(2, '0') + ' ' + MESES_CORTO[d.getMonth()];
}

/** "10/07/2026 · 14:32" */
export function fmtDateTime(ts: number): string {
  const d = new Date(ts);
  return (
    String(d.getDate()).padStart(2, '0') +
    '/' +
    String(d.getMonth() + 1).padStart(2, '0') +
    '/' +
    d.getFullYear() +
    ' · ' +
    String(d.getHours()).padStart(2, '0') +
    ':' +
    String(d.getMinutes()).padStart(2, '0')
  );
}

/** "12/09/2026" */
export function fmtDate(ts: number): string {
  const d = new Date(ts);
  return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
}

/** "Julio 2026" */
export function fmtMonth(year: number, month: number): string {
  return MESES_LARGO[month] + ' ' + year;
}
