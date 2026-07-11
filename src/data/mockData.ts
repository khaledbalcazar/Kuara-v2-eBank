// Datos estáticos del sitio público y catálogos de la banca web.
// El estado dinámico (cuentas, saldos, movimientos, tarjetas, etc.) vive en src/context/BankContext.tsx.

export const servicios: [string, string, string][] = [
  ['⚡', 'ANDE', 'Electricidad'],
  ['💧', 'ESSAP', 'Agua'],
  ['📱', 'Tigo', 'Recargas y facturas'],
  ['📱', 'Personal', 'Recargas y facturas'],
  ['📞', 'Copaco', 'Telefonía'],
  ['📺', 'Tigo Star', 'TV e internet'],
  ['🏛️', 'SET', 'Impuestos'],
  ['🏛️', 'Municipalidad', 'Tasas y patentes'],
  ['🎓', 'Universidades', 'Cuotas'],
  ['🛡️', 'Seguros', 'Pólizas'],
  ['🏠', 'IPS', 'Aportes'],
  ['➕', 'Más', 'Ver todos'],
];

export const contactosFrecuentes: [string, string, string][] = [
  ['JP', 'Juan Pérez', 'juan.perez'],
  ['MG', 'María González', 'mgonzalez'],
  ['LT', 'Luis Torres', 'ltorres.py'],
  ['AA', 'Ana Ayala', 'anaayala'],
];

export const beneficiosData: [string, string, string][] = [
  ['⛽', 'Combustible', 'Hasta 15% de descuento en estaciones de servicio de todo el país.'],
  ['🍽️', 'Gastronomía', '30% de reintegro los fines de semana en restaurantes adheridos.'],
  ['🛍️', 'Comercios', 'Cuotas sin interés y promos exclusivas con tu Kuara Black.'],
  ['🎬', 'Entretenimiento', '2x1 en cines y descuentos en streaming y eventos.'],
  ['✈️', 'Viajes', 'Millas y beneficios en aerolíneas y hoteles.'],
  ['🏥', 'Salud', 'Descuentos en farmacias y centros médicos.'],
];

export const faqData: [string, string][] = [
  ['¿Cómo abro una cuenta?', 'Descargá la app o hacé clic en “Abrí tu cuenta”. Solo necesitás tu cédula y una selfie. En 5 minutos tenés tu CBU.'],
  ['¿Tiene costo de mantenimiento?', 'No. La Cuenta Kuara no tiene costo de apertura ni de mantenimiento mensual.'],
  ['¿Es seguro?', 'Sí. Somos una entidad regulada por el BCP, con seguridad de nivel bancario y depósitos garantizados por el FGD.'],
  ['¿Cómo transfiero plata?', 'Desde la banca web o la app, en Transferencias. Las transferencias SIPAP son inmediatas y gratuitas.'],
  ['¿Atienden fuera de horario?', 'Nuestro chat y línea telefónica funcionan las 24 horas, todos los días.'],
];

export const productos: [string, string, string, string][] = [
  ['💳', 'Cuenta Kuara', 'Caja de ahorro y cuenta corriente sin costo de apertura ni mantenimiento. Tu CBU al instante.', '/cuentas'],
  ['🟠', 'Tarjetas', 'Débito y crédito Visa/Mastercard internacionales, con control total desde la app.', '/tarjetas'],
  ['📈', 'Inversiones', 'Hacé crecer tu plata con plazos fijos digitales y fondos, desde ₲ 500.000.', '/inversiones'],
  ['💰', 'Préstamos', 'Préstamos personales aprobados en minutos, con la tasa que ves desde el primer día.', '/prestamos'],
  ['🏢', 'Kuara Empresas', 'Cuentas, pagos masivos y cobranzas para tu PyME o comercio.', '/empresas'],
  ['🎁', 'Beneficios', 'Hasta 30% de descuento en gastronomía, combustible y comercios de todo el país.', '/beneficios'],
];

export const navList: [string, string][] = [
  ['Cuentas', '/cuentas'],
  ['Tarjetas', '/tarjetas'],
  ['Préstamos', '/prestamos'],
  ['Inversiones', '/inversiones'],
  ['Empresas', '/empresas'],
  ['Beneficios', '/beneficios'],
  ['Nosotros', '/nosotros'],
  ['Ayuda', '/ayuda'],
];

export const appNavList: [string, string, string][] = [
  ['Resumen', '/app/resumen', '◧'],
  ['Cuentas', '/app/cuentas', '▤'],
  ['Transferencias', '/app/transferencias', '⇄'],
  ['SIP', '/app/sip', '⚡'],
  ['PIX', '/app/pix', '📲'],
  ['SWIFT', '/app/swift', '🌐'],
  ['Pagos', '/app/pagos', '⊞'],
  ['Tarjetas', '/app/tarjetas', '▭'],
  ['Inversiones', '/app/inversiones', '↗'],
  ['Ahorro Programado', '/app/ahorro-programado', '💼'],
  ['Fondos Mutuos', '/app/fondos-mutuos', '📊'],
  ['Casa de Bolsa', '/app/bolsa', '📈'],
  ['Seguros', '/app/seguros', '🛡️'],
  ['Préstamos', '/app/prestamos', '⊕'],
  ['Trámites', '/app/tramites', '📋'],
  ['Límites y Ajustes', '/app/configuraciones', '⚙'],
  ['Perfil', '/app/perfil', '◉'],
];

export const appTitles: Record<string, string> = {
  resumen: 'Resumen',
  cuentas: 'Mis cuentas',
  transferencias: 'Transferencias',
  sip: 'SIP — Pagos Instantáneos',
  pix: 'PIX',
  swift: 'Giros SWIFT',
  pagos: 'Pago de servicios',
  tarjetas: 'Mis tarjetas',
  inversiones: 'Inversiones',
  'ahorro-programado': 'Ahorro Programado',
  'fondos-mutuos': 'Fondos Mutuos',
  bolsa: 'Casa de Bolsa',
  seguros: 'Seguros',
  prestamos: 'Préstamos',
  tramites: 'Trámites y Consultas',
  configuraciones: 'Límites y Ajustes',
  perfil: 'Mi perfil',
  qr: 'Pagar con QR',
};
