export const FONDOS_MUTUOS = [
  { id: 'conservador', nombre: 'Kuara Conservador', tnaEsperada: 8, riesgo: 'Bajo', descripcion: 'Bonos soberanos y depósitos a plazo. Volatilidad mínima.' },
  { id: 'moderado', nombre: 'Kuara Moderado', tnaEsperada: 13, riesgo: 'Medio', descripcion: 'Mezcla de renta fija y variable local e internacional.' },
  { id: 'agresivo', nombre: 'Kuara Agresivo', tnaEsperada: 19, riesgo: 'Alto', descripcion: 'Mayor exposición a renta variable. Mayor volatilidad, mayor potencial.' },
] as const;

export const INSTRUMENTOS_BOLSA = [
  { id: 'bono-py', nombre: 'Bono del Tesoro PY 2030', basePrecio: 105.2, moneda: 'Gs' as const },
  { id: 'etf-sp500', nombre: 'ETF S&P 500', basePrecio: 450, moneda: 'USD' as const },
  { id: 'accion-corp', nombre: 'Acciones Corp Industrial SA', basePrecio: 18500, moneda: 'Gs' as const },
] as const;

export const POLIZAS_SEGURO = [
  { id: 'auto', nombre: 'Seguro Auto Full', primaMensual: 180000, descripcion: 'Cobertura total, responsabilidad civil y asistencia en ruta 24hs.' },
  { id: 'hogar', nombre: 'Seguro Hogar', primaMensual: 95000, descripcion: 'Incendio, robo y daños por agua para tu vivienda.' },
  { id: 'vida', nombre: 'Seguro de Vida', primaMensual: 65000, descripcion: 'Cobertura para tu familia ante imprevistos.' },
  { id: 'celular', nombre: 'Seguro Celular y Gadgets', primaMensual: 35000, descripcion: 'Robo, rotura de pantalla y daños accidentales.' },
] as const;

function hashCode(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** Precio pseudo-vivo determinístico: fluctúa día a día dentro de +/-6% del precio base, sin depender de un feed real de mercado. */
export function precioSimulado(instrumentoId: string, basePrecio: number): number {
  const dayBucket = Math.floor(Date.now() / 86400000);
  const h = hashCode(instrumentoId + dayBucket);
  const variacion = ((h % 1200) - 600) / 10000; // -6% a +6%
  return Math.round(basePrecio * (1 + variacion) * 100) / 100;
}
