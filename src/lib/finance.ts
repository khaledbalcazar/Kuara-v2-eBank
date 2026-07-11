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

/** Deterministic positive hash for generating stable fake data from a string. */
export function hashCode(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export function randomId(): string {
  return Math.random().toString(36).slice(2, 10);
}
