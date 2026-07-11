/** Monthly installment using the French amortization system. */
export function cuotaFrancesa(monto: number, tna: number, meses: number): number {
  const i = tna / 100 / 12;
  if (i === 0) return Math.round(monto / meses);
  return Math.round((monto * i) / (1 - Math.pow(1 + i, -meses)));
}

/** Simple interest earned by a fixed deposit over `dias` days at `tna` % annual. */
export function interesPlazoFijo(monto: number, tna: number, dias: number): number {
  return Math.round((monto * (tna / 100) * dias) / 365);
}

export function sipapRef(): string {
  return 'SIPAP-' + Math.random().toString(16).slice(2, 10).toUpperCase();
}
