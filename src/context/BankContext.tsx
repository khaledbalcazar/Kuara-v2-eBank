import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Currency } from '../lib/format';
import { fmt } from '../lib/format';
import { cuotaFrancesa, interesPlazoFijo, randomId } from '../lib/finance';

// ==================== Tipos ====================

export interface Account {
  id: string;
  tipo: string;
  numero: string;
  saldo: number;
  cur: Currency;
}

export interface Movement {
  id: string;
  accountId: string;
  d: string;
  c: string;
  ts: number;
  m: number;
  cur: Currency;
  ic: string;
}

export interface Card {
  id: string;
  red: string;
  nombre: string;
  last4: string;
  tipo: 'Crédito' | 'Débito' | 'Virtual';
  saldo: number;
  limite?: number;
  cierre?: string;
  venc: string;
  bg: string;
  frozen: boolean;
  exterior: boolean;
}

export interface PlazoFijo {
  id: string;
  monto: number;
  dias: number;
  tna: number;
  inicio: number;
  vence: number;
  estado: 'Activo' | 'Rescatado' | 'Cobrado';
}

export interface Loan {
  id: string;
  nombre: string;
  monto: number;
  cuota: number;
  cuotasTotal: number;
  cuotasPagadas: number;
  tna: number;
}

export interface Vencimiento {
  id: string;
  ic: string;
  nombre: string;
  vence: string;
  monto: number;
}

export interface Notif {
  id: string;
  ts: number;
  text: string;
  read: boolean;
}

export interface Profile {
  nombre: string;
  inicial: string;
  email: string;
  doc: string;
  tel: string;
  dir: string;
  nivel: string;
  biometria: boolean;
  notifPush: boolean;
}

export interface ReceiptData {
  nro: string;
  tipo: string;
  ts: number;
  monto: number;
  cur: Currency;
  detalle: [string, string][];
}

export type OpResult = { ok: true; receipt: ReceiptData } | { ok: false; error: string };

// --- NUEVOS TIPOS V3 ---

export interface SavingsPocket {
  id: string;
  nombre: string;
  montoMeta: number;
  montoActual: number;
  fechaCreacion: number;
}

export interface ScheduledTransfer {
  id: string;
  fromId: string;
  to: string;
  amount: number;
  concept: string;
  fechaProgramada: string;
}

export interface AdminRequest {
  id: string;
  tipo: 'Aumento Límite' | 'Tarjeta Adicional' | 'Chequera' | 'Desconocimiento' | 'Préstamo Manual';
  clientName: string;
  fecha: number;
  estado: 'Pendiente' | 'Aprobado' | 'Rechazado';
  detalle: string;
  monto?: number;
  referenceId?: string;
  cuotas?: number;
}

export interface TicketSoporte {
  id: string;
  tipo: 'Reclamo' | 'Reposición Tarjeta' | 'Nueva Chequera' | 'Estado de Entrega' | 'Límites Especiales';
  detalle: string;
  fecha: number;
  estado: 'Pendiente' | 'En Proceso' | 'Resuelto';
  comentarioAdmin?: string;
}

interface BankState {
  version: number;
  logged: boolean;
  opCounter: number;
  profile: Profile;
  accounts: Account[];
  movements: Movement[];
  cards: Card[];
  plazos: PlazoFijo[];
  loans: Loan[];
  preAprobado: { monto: number; tna: number; maxCuotas: number } | null;
  vencimientos: Vencimiento[];
  notifs: Notif[];
  // Campos V3
  pockets: SavingsPocket[];
  scheduledTransfers: ScheduledTransfer[];
  adminRequests: AdminRequest[];
  autoToken: boolean;
  sessionLogs: string[];
  limits: {
    dailyGs: number;
    monthlyGs: number;
    dailyUsd: number;
    monthlyUsd: number;
  };
  ticketsSoporte: TicketSoporte[];
}

// ==================== Seed ====================

const STORAGE_KEY = 'kuara-bank-v3';
const DAY = 86400000;

function at(daysAgo: number, h = 12, min = 0): number {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(h, min, 0, 0);
  return d.getTime();
}

function seed(): BankState {
  return {
    version: 3,
    logged: false,
    opCounter: 1042,
    autoToken: true,
    profile: {
      nombre: 'KHALED NAHUM FARID BALCAZAR BALCAZAR',
      inicial: 'KB',
      email: 'Khaledbalcazar@gmail.com',
      doc: '7.839.240',
      tel: '+595 981 445 812',
      dir: 'Asunción, PY',
      nivel: 'Kuara Black',
      biometria: true,
      notifPush: true,
    },
    accounts: [
      { id: 'ca', tipo: 'Caja de ahorro', numero: 'ES 0012-4458-9', saldo: 12840500, cur: 'Gs' },
      { id: 'cc', tipo: 'Cuenta corriente', numero: 'ES 0012-4459-0', saldo: 3920000, cur: 'Gs' },
      { id: 'usd', tipo: 'Cuenta en dólares', numero: 'ES 0012-9981-2', saldo: 2450.75, cur: 'USD' },
    ],
    movements: [
      { id: randomId(), accountId: 'ca', d: 'Supermercado Stock', c: 'Compras', ts: at(0, 14, 20), m: -185400, cur: 'Gs', ic: '🛒' },
      { id: randomId(), accountId: 'ca', d: 'Transferencia recibida — Juan P.', c: 'Ingreso', ts: at(0, 9, 5), m: 1200000, cur: 'Gs', ic: '↓' },
      { id: randomId(), accountId: 'ca', d: 'ANDE — Factura de luz', c: 'Servicios', ts: at(1, 18, 42), m: -342000, cur: 'Gs', ic: '⚡' },
      { id: randomId(), accountId: 'ca', d: 'Netflix', c: 'Suscripciones', ts: at(2, 10, 12), m: -55000, cur: 'Gs', ic: '▶' },
      { id: randomId(), accountId: 'ca', d: 'Sueldo — Tech Solutions SA', c: 'Ingreso', ts: at(5, 8, 0), m: 6500000, cur: 'Gs', ic: '💼' },
      { id: randomId(), accountId: 'ca', d: 'Farmacenter', c: 'Salud', ts: at(6, 17, 40), m: -98700, cur: 'Gs', ic: '💊' },
      { id: randomId(), accountId: 'cc', d: 'Recarga Tigo', c: 'Servicios', ts: at(7, 12, 0), m: -50000, cur: 'Gs', ic: '📱' },
      { id: randomId(), accountId: 'cc', d: 'Cafetería Kaffee', c: 'Gastronomía', ts: at(8, 9, 30), m: -42000, cur: 'Gs', ic: '☕' },
      { id: randomId(), accountId: 'usd', d: 'Compra de dólares', c: 'Cambio', ts: at(9, 11, 0), m: 450, cur: 'USD', ic: '💵' },
      { id: randomId(), accountId: 'ca', d: 'Sueldo — Tech Solutions SA', c: 'Ingreso', ts: at(35, 8, 0), m: 6500000, cur: 'Gs', ic: '💼' },
      { id: randomId(), accountId: 'ca', d: 'Alquiler — Dpto Villa Morra', c: 'Vivienda', ts: at(38, 10, 0), m: -2800000, cur: 'Gs', ic: '🏠' },
    ],
    cards: [
      {
        id: 'black',
        red: 'VISA',
        nombre: 'Kuara Black',
        last4: '4417',
        tipo: 'Crédito',
        saldo: 2480000,
        limite: 15000000,
        cierre: '28/07',
        venc: '12/29',
        bg: 'linear-gradient(135deg,#17121F,#3a2d4d)',
        frozen: false,
        exterior: true,
      },
      {
        id: 'debito',
        red: 'Mastercard',
        nombre: 'Kuara Débito',
        last4: '8820',
        tipo: 'Débito',
        saldo: 0,
        venc: '08/28',
        bg: 'linear-gradient(135deg,#FF5A36,#FF8A4C)',
        frozen: false,
        exterior: false,
      },
    ],
    plazos: [
      { id: 'pf1', monto: 15000000, dias: 90, tna: 15, inicio: at(28), vence: at(28) + 90 * DAY, estado: 'Activo' },
      { id: 'pf2', monto: 10000000, dias: 30, tna: 12.5, inicio: at(12), vence: at(12) + 30 * DAY, estado: 'Activo' },
    ],
    loans: [{ id: 'l1', nombre: 'Préstamo personal', monto: 8400000, cuota: 548900, cuotasTotal: 36, cuotasPagadas: 11, tna: 24 }],
    preAprobado: { monto: 25000000, tna: 24, maxCuotas: 48 },
    vencimientos: [
      { id: 'v1', ic: '⚡', nombre: 'ANDE — Julio', vence: 'Vence 15/07', monto: 342000 },
      { id: 'v2', ic: '💧', nombre: 'ESSAP — Julio', vence: 'Vence 18/07', monto: 128500 },
      { id: 'v3', ic: '📺', nombre: 'Tigo Star', vence: 'Vence 22/07', monto: 189000 },
    ],
    notifs: [
      { id: randomId(), ts: at(0, 9, 5), text: 'Recibiste ₲ 1.200.000 de Juan P.', read: false },
      { id: randomId(), ts: at(1, 18, 42), text: 'Pagaste tu factura de ANDE (₲ 342.000).', read: true },
      { id: randomId(), ts: at(5, 8, 1), text: 'Tu sueldo de Tech Solutions SA fue acreditado.', read: true },
    ],
    pockets: [
      { id: 'p1', nombre: 'Vacaciones Encarnación', montoMeta: 5000000, montoActual: 1500000, fechaCreacion: at(15) },
      { id: 'p2', nombre: 'Cambio de notebook', montoMeta: 8000000, montoActual: 3000000, fechaCreacion: at(5) },
    ],
    scheduledTransfers: [
      { id: 's1', fromId: 'ca', to: 'Luis Torres (Alias: ltorres.py)', amount: 450000, concept: 'Alquiler fútbol', fechaProgramada: '2026-07-20' },
    ],
    adminRequests: [
      { id: 'req1', tipo: 'Aumento Límite', clientName: 'Camila Rojas', fecha: at(1, 10, 30), estado: 'Aprobado', detalle: 'Aumento de límite solicitado de ₲ 15M a ₲ 20M para gastos de viaje.', monto: 5000000, referenceId: 'black' },
      { id: 'req2', tipo: 'Tarjeta Adicional', clientName: 'Camila Rojas', fecha: at(0, 16, 15), estado: 'Pendiente', detalle: 'Tarjeta adicional Mastercard para Esteban Rojas (Familiar).' },
    ],
    sessionLogs: [
      new Date(Date.now() - 3600000 * 48).toLocaleString('es-PY'), // Penultimate
      new Date(Date.now() - 3600000 * 24).toLocaleString('es-PY')  // Last
    ],
    limits: {
      dailyGs: 10000000,
      monthlyGs: 50000000,
      dailyUsd: 2000,
      monthlyUsd: 10000
    },
    ticketsSoporte: [
      { id: 't1', tipo: 'Reclamo', detalle: 'Doble cobro en factura de Netflix. Se debitó dos veces.', fecha: at(3, 10, 0), estado: 'Resuelto', comentarioAdmin: 'Verificado y reembolsado en cuenta corriente.' },
      { id: 't2', tipo: 'Nueva Chequera', detalle: 'Solicitud de chequera corporativa de 50 hojas.', fecha: at(1, 14, 30), estado: 'En Proceso' }
    ]
  };
}

function load(): BankState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as BankState;
      if (parsed && parsed.version === 3) {
        if (parsed.autoToken === undefined) {
          parsed.autoToken = true;
        }
        if (!parsed.sessionLogs) {
          parsed.sessionLogs = [
            new Date(Date.now() - 3600000 * 48).toLocaleString('es-PY'),
            new Date(Date.now() - 3600000 * 24).toLocaleString('es-PY')
          ];
        }
        if (!parsed.limits) {
          parsed.limits = {
            dailyGs: 10000000,
            monthlyGs: 50000000,
            dailyUsd: 2000,
            monthlyUsd: 10000
          };
        }
        if (!parsed.ticketsSoporte) {
          parsed.ticketsSoporte = [
            { id: 't1', tipo: 'Reclamo', detalle: 'Doble cobro en factura de Netflix. Se debitó dos veces.', fecha: Date.now() - 3600000 * 24 * 3, estado: 'Resuelto', comentarioAdmin: 'Verificado y reembolsado en cuenta corriente.' },
            { id: 't2', tipo: 'Nueva Chequera', detalle: 'Solicitud de chequera corporativa de 50 hojas.', fecha: Date.now() - 3600000 * 24 * 1, estado: 'En Proceso' }
          ];
        }
        if (parsed.profile.nombre === 'Camila Rojas') {
          parsed.profile.nombre = 'KHALED NAHUM FARID BALCAZAR BALCAZAR';
          parsed.profile.inicial = 'KB';
          parsed.profile.email = 'Khaledbalcazar@gmail.com';
        }
        return parsed;
      }
    }
  } catch {
    // corrupted storage -> reseed
  }
  return seed();
}

// Generador de Token Seguro determinista basado en el tiempo actual (rotación de 30 seg)
function generateTokenCode(): string {
  const steps = Math.floor(Date.now() / 30000);
  const seedNum = (steps * 719231) % 900000;
  return String(100000 + seedNum);
}

// ==================== Contexto ====================

interface BankContextValue {
  state: BankState;
  tokenCode: string;
  tokenTimeLeft: number;
  login: () => void;
  logout: () => void;
  resetDemo: () => void;
  markNotifsRead: () => void;
  transfer: (args: { fromId: string; to: string; amount: number; concept: string; token?: string }) => OpResult;
  payService: (args: { icon: string; nombre: string; ref: string; amount: number; fromId?: string; token?: string }) => OpResult;
  payVencimiento: (id: string, token?: string) => OpResult;
  qrPay: (args: { merchant: string; amount: number; fromId?: string; token?: string }) => OpResult;
  payCard: (args: { cardId: string; amount: number; fromId: string; token?: string }) => OpResult;
  toggleFrozen: (cardId: string) => void;
  toggleExterior: (cardId: string) => void;
  createVirtualCard: () => Card;
  createPlazoFijo: (args: { monto: number; dias: number; tna: number; token?: string }) => OpResult;
  rescatarPlazo: (id: string) => OpResult;
  payLoanCuota: (id: string) => OpResult;
  requestLoan: (args: { monto: number; meses: number; token?: string }) => OpResult;
  updateProfile: (patch: Partial<Profile>) => void;
  
  // NUEVAS FUNCIONALIDADES
  createPocket: (args: { nombre: string; montoMeta: number }) => void;
  addMoneyToPocket: (id: string, amount: number, fromAccountId: string) => OpResult;
  withdrawMoneyFromPocket: (id: string, amount: number, toAccountId: string) => OpResult;
  deletePocket: (id: string, toAccountId: string) => void;
  
  exchangeCurrency: (args: { fromId: string; toId: string; amountFrom: number; amountTo: number; rate: number; token?: string }) => OpResult;
  
  scheduleTransfer: (args: { fromId: string; to: string; amount: number; concept: string; fechaProgramada: string }) => OpResult;
  cancelScheduledTransfer: (id: string) => void;
  
  addAdminRequest: (req: Omit<AdminRequest, 'id' | 'fecha' | 'estado' | 'clientName'>) => void;
  resolveAdminRequest: (id: string, action: 'Aprobado' | 'Rechazado') => void;
  toggleAutoToken: () => void;
  unifySudamerisAccount: (oldAccountNumber: string) => OpResult;
  updateLimits: (limits: { dailyGs: number; monthlyGs: number; dailyUsd: number; monthlyUsd: number; }) => void;
  addTicketSoporte: (ticket: Omit<TicketSoporte, 'id' | 'fecha' | 'estado'>) => void;
}

const BankContext = createContext<BankContextValue | null>(null);

export function BankProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<BankState>(load);
  const [tokenCode, setTokenCode] = useState(generateTokenCode);
  const [tokenTimeLeft, setTokenTimeLeft] = useState(() => 30 - (Math.floor(Date.now() / 1000) % 30));

  const ref = useRef(state);
  ref.current = state;

  const tokenRef = useRef(tokenCode);
  tokenRef.current = tokenCode;

  // Actualizador de token rotativo cada segundo
  useEffect(() => {
    const interval = setInterval(() => {
      const nowMs = Date.now();
      const nextCode = generateTokenCode();
      const timeLeft = 30 - (Math.floor(nowMs / 1000) % 30);
      
      setTokenCode(nextCode);
      setTokenTimeLeft(timeLeft);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  function commit(next: BankState) {
    ref.current = next;
    setState(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // storage full
    }
  }

  function makeReceipt(s: BankState, tipo: string, monto: number, cur: Currency, detalle: [string, string][]): { receipt: ReceiptData; opCounter: number } {
    const opCounter = s.opCounter + 1;
    return {
      opCounter,
      receipt: { nro: 'OP-' + String(opCounter).padStart(7, '0'), tipo, ts: Date.now(), monto, cur, detalle },
    };
  }

  function notif(text: string): Notif {
    return { id: randomId(), ts: Date.now(), text, read: false };
  }

  function debit(s: BankState, accountId: string, amount: number): Account[] {
    return s.accounts.map((a) => (a.id === accountId ? { ...a, saldo: a.saldo - amount } : a));
  }

  function credit(s: BankState, accountId: string, amount: number): Account[] {
    return s.accounts.map((a) => (a.id === accountId ? { ...a, saldo: a.saldo + amount } : a));
  }

  function mov(accountId: string, d: string, c: string, m: number, cur: Currency, ic: string): Movement {
    return { id: randomId(), accountId, d, c, ts: Date.now(), m, cur, ic };
  }

  const sipapRef = () => 'SIPAP-' + Math.random().toString(16).slice(2, 10).toUpperCase();

  // Validación de Token de Seguridad
  function validateToken(tokenProvided?: string): { ok: true } | { ok: false; error: string } {
    if (ref.current.autoToken) {
      return { ok: true };
    }
    if (!tokenProvided) {
      return { ok: false, error: 'Se requiere un Token de Seguridad para autorizar esta operación.' };
    }
    if (tokenProvided.trim() !== tokenRef.current) {
      return { ok: false, error: 'El Token de Seguridad ingresado es incorrecto o ya expiró. Por favor, verifique el token rotativo actual.' };
    }
    return { ok: true };
  }

  // ---------- Operaciones ----------

  const transfer: BankContextValue['transfer'] = ({ fromId, to, amount, concept, token }) => {
    const tokenVal = validateToken(token);
    if (!tokenVal.ok) return { ok: false, error: tokenVal.error };

    const s = ref.current;
    const acc = s.accounts.find((a) => a.id === fromId);
    if (!acc) return { ok: false, error: 'Elegí una cuenta de origen' };
    if (!to || to.trim().length < 3) return { ok: false, error: 'Ingresá un CBU o alias válido' };
    if (!amount || amount <= 0) return { ok: false, error: 'Ingresá un monto mayor a cero' };
    if (amount > acc.saldo) return { ok: false, error: 'Saldo insuficiente en ' + acc.tipo };

    const { receipt, opCounter } = makeReceipt(s, 'Transferencia enviada', amount, acc.cur, [
      ['Desde', acc.tipo + ' · ' + acc.numero],
      ['Para', to.trim()],
      ['Concepto', concept.trim() || 'Varios'],
      ['Red', 'SIPAP · acreditación inmediata PY'],
      ['Autorización', 'Token Seguro Digital'],
      ['Referencia', sipapRef()],
    ]);
    commit({
      ...s,
      opCounter,
      accounts: debit(s, fromId, amount),
      movements: [mov(fromId, 'Transferencia a ' + to.trim(), 'Transferencia', -amount, acc.cur, '⇄'), ...s.movements],
      notifs: [notif('Transferencia enviada a ' + to.trim() + ' por ' + amount.toLocaleString('es-PY') + ' ' + acc.cur + '.'), ...s.notifs],
    });
    return { ok: true, receipt };
  };

  const payService: BankContextValue['payService'] = ({ icon, nombre, ref: nis, amount, fromId = 'ca', token }) => {
    const tokenVal = validateToken(token);
    if (!tokenVal.ok) return { ok: false, error: tokenVal.error };

    const s = ref.current;
    const acc = s.accounts.find((a) => a.id === fromId)!;
    if (amount > acc.saldo) return { ok: false, error: 'Saldo insuficiente en ' + acc.tipo };

    const { receipt, opCounter } = makeReceipt(s, 'Pago de servicio', amount, 'Gs', [
      ['Servicio', nombre],
      ['Nro. de cliente', nis],
      ['Cuenta de débito', acc.tipo + ' · ' + acc.numero],
      ['Autorización', 'Token Seguro Digital'],
      ['Referencia', sipapRef()],
    ]);
    commit({
      ...s,
      opCounter,
      accounts: debit(s, fromId, amount),
      movements: [mov(fromId, nombre + ' — Factura', 'Servicios', -amount, 'Gs', icon), ...s.movements],
      notifs: [notif('Pagaste tu factura de ' + nombre + '.'), ...s.notifs],
    });
    return { ok: true, receipt };
  };

  const payVencimiento: BankContextValue['payVencimiento'] = (id, token) => {
    const tokenVal = validateToken(token);
    if (!tokenVal.ok) return { ok: false, error: tokenVal.error };

    const s = ref.current;
    const v = s.vencimientos.find((x) => x.id === id);
    if (!v) return { ok: false, error: 'Factura no encontrada' };
    const acc = s.accounts.find((a) => a.id === 'ca')!;
    if (v.monto > acc.saldo) return { ok: false, error: 'Saldo insuficiente en ' + acc.tipo };

    const { receipt, opCounter } = makeReceipt(s, 'Pago de servicio', v.monto, 'Gs', [
      ['Servicio', v.nombre],
      ['Cuenta de débito', acc.tipo + ' · ' + acc.numero],
      ['Autorización', 'Token Seguro Digital'],
      ['Referencia', sipapRef()],
    ]);
    commit({
      ...s,
      opCounter,
      accounts: debit(s, 'ca', v.monto),
      movements: [mov('ca', v.nombre, 'Servicios', -v.monto, 'Gs', v.ic), ...s.movements],
      vencimientos: s.vencimientos.filter((x) => x.id !== id),
      notifs: [notif('Pagaste ' + v.nombre + '.'), ...s.notifs],
    });
    return { ok: true, receipt };
  };

  const qrPay: BankContextValue['qrPay'] = ({ merchant, amount, fromId = 'ca', token }) => {
    const tokenVal = validateToken(token);
    if (!tokenVal.ok) return { ok: false, error: tokenVal.error };

    const s = ref.current;
    const acc = s.accounts.find((a) => a.id === fromId)!;
    if (amount > acc.saldo) return { ok: false, error: 'Saldo insuficiente en ' + acc.tipo };

    const { receipt, opCounter } = makeReceipt(s, 'Pago con QR', amount, 'Gs', [
      ['Comercio', merchant],
      ['Cuenta de débito', acc.tipo + ' · ' + acc.numero],
      ['Medio', 'QR Kuara · SIPAP'],
      ['Autorización', 'Token Seguro Digital'],
      ['Referencia', sipapRef()],
    ]);
    commit({
      ...s,
      opCounter,
      accounts: debit(s, fromId, amount),
      movements: [mov(fromId, merchant, 'Pago QR', -amount, 'Gs', '▦'), ...s.movements],
      notifs: [notif('Pagaste con QR en ' + merchant + '.'), ...s.notifs],
    });
    return { ok: true, receipt };
  };

  const payCard: BankContextValue['payCard'] = ({ cardId, amount, fromId, token }) => {
    const tokenVal = validateToken(token);
    if (!tokenVal.ok) return { ok: false, error: tokenVal.error };

    const s = ref.current;
    const card = s.cards.find((c) => c.id === cardId);
    const acc = s.accounts.find((a) => a.id === fromId);
    if (!card || !acc) return { ok: false, error: 'Datos inválidos' };
    if (!amount || amount <= 0) return { ok: false, error: 'Ingresá un monto mayor a cero' };
    if (amount > acc.saldo) return { ok: false, error: 'Saldo insuficiente en ' + acc.tipo };
    if (amount > card.saldo) return { ok: false, error: 'El monto supera el saldo de la tarjeta' };

    const { receipt, opCounter } = makeReceipt(s, 'Pago de tarjeta', amount, 'Gs', [
      ['Tarjeta', card.nombre + ' •••• ' + card.last4],
      ['Cuenta de débito', acc.tipo + ' · ' + acc.numero],
      ['Autorización', 'Token Seguro Digital'],
      ['Saldo restante', '₲ ' + (card.saldo - amount).toLocaleString('es-PY')],
    ]);
    commit({
      ...s,
      opCounter,
      accounts: debit(s, fromId, amount),
      cards: s.cards.map((c) => (c.id === cardId ? { ...c, saldo: c.saldo - amount } : c)),
      movements: [mov(fromId, 'Pago tarjeta ' + card.nombre, 'Tarjetas', -amount, 'Gs', '▭'), ...s.movements],
      notifs: [notif('Pagaste ₲ ' + amount.toLocaleString('es-PY') + ' de tu ' + card.nombre + '.'), ...s.notifs],
    });
    return { ok: true, receipt };
  };

  const toggleFrozen: BankContextValue['toggleFrozen'] = (cardId) => {
    const s = ref.current;
    const card = s.cards.find((c) => c.id === cardId);
    if (!card) return;
    commit({
      ...s,
      cards: s.cards.map((c) => (c.id === cardId ? { ...c, frozen: !c.frozen } : c)),
      notifs: [notif((card.frozen ? 'Descongelaste' : 'Congelaste') + ' tu ' + card.nombre + '.'), ...s.notifs],
    });
  };

  const toggleExterior: BankContextValue['toggleExterior'] = (cardId) => {
    const s = ref.current;
    commit({ ...s, cards: s.cards.map((c) => (c.id === cardId ? { ...c, exterior: !c.exterior } : c)) });
  };

  const createVirtualCard: BankContextValue['createVirtualCard'] = () => {
    const s = ref.current;
    const last4 = String(1000 + Math.floor(Math.random() * 9000));
    const card: Card = {
      id: 'v-' + randomId(),
      red: 'VISA',
      nombre: 'Kuara Virtual',
      last4,
      tipo: 'Virtual',
      saldo: 0,
      venc: '07/29',
      bg: 'linear-gradient(135deg,#6D28D9,#A855F7)',
      frozen: false,
      exterior: true,
    };
    commit({ ...s, cards: [...s.cards, card], notifs: [notif('Creaste una tarjeta virtual terminada en ' + last4 + '.'), ...s.notifs] });
    return card;
  };

  const createPlazoFijo: BankContextValue['createPlazoFijo'] = ({ monto, dias, tna, token }) => {
    const tokenVal = validateToken(token);
    if (!tokenVal.ok) return { ok: false, error: tokenVal.error };

    const s = ref.current;
    const acc = s.accounts.find((a) => a.id === 'ca')!;
    if (!monto || monto < 500000) return { ok: false, error: 'El monto mínimo es ₲ 500.000' };
    if (monto > acc.saldo) return { ok: false, error: 'Saldo insuficiente en ' + acc.tipo };

    const vence = Date.now() + dias * DAY;
    const interes = interesPlazoFijo(monto, tna, dias);
    const pf: PlazoFijo = { id: randomId(), monto, dias, tna, inicio: Date.now(), vence, estado: 'Activo' };
    const { receipt, opCounter } = makeReceipt(s, 'Plazo fijo constituido', monto, 'Gs', [
      ['Plazo', dias + ' días · TNA ' + tna.toLocaleString('es-PY') + '%'],
      ['Interés estimado', '₲ ' + interes.toLocaleString('es-PY')],
      ['Al vencimiento cobrás', '₲ ' + (monto + interes).toLocaleString('es-PY')],
      ['Cuenta de débito', acc.tipo + ' · ' + acc.numero],
      ['Autorización', 'Token Seguro Digital'],
    ]);
    commit({
      ...s,
      opCounter,
      accounts: debit(s, 'ca', monto),
      plazos: [pf, ...s.plazos],
      movements: [mov('ca', 'Constitución plazo fijo ' + dias + ' días', 'Inversiones', -monto, 'Gs', '📈'), ...s.movements],
      notifs: [notif('Constituiste un plazo fijo de ₲ ' + monto.toLocaleString('es-PY') + '.'), ...s.notifs],
    });
    return { ok: true, receipt };
  };

  const rescatarPlazo: BankContextValue['rescatarPlazo'] = (id) => {
    const s = ref.current;
    const pf = s.plazos.find((p) => p.id === id);
    if (!pf || pf.estado !== 'Activo') return { ok: false, error: 'Plazo fijo no disponible' };

    const vencido = Date.now() >= pf.vence;
    const interes = vencido ? interesPlazoFijo(pf.monto, pf.tna, pf.dias) : 0;
    const total = pf.monto + interes;
    const { receipt, opCounter } = makeReceipt(s, vencido ? 'Plazo fijo cobrado' : 'Rescate anticipado', total, 'Gs', [
      ['Capital', '₲ ' + pf.monto.toLocaleString('es-PY')],
      ['Intereses', '₲ ' + interes.toLocaleString('es-PY') + (vencido ? '' : ' (rescate anticipado)')],
      ['Acreditado en', 'Caja de ahorro · ES 0012-4458-9'],
    ]);
    commit({
      ...s,
      opCounter,
      accounts: credit(s, 'ca', total),
      plazos: s.plazos.map((p) => (p.id === id ? { ...p, estado: vencido ? 'Cobrado' : 'Rescatado' } : p)),
      movements: [mov('ca', (vencido ? 'Cobro' : 'Rescate') + ' plazo fijo', 'Inversiones', total, 'Gs', '📈'), ...s.movements],
      notifs: [notif('Se acreditó ₲ ' + total.toLocaleString('es-PY') + ' de tu plazo fijo.'), ...s.notifs],
    });
    return { ok: true, receipt };
  };

  const payLoanCuota: BankContextValue['payLoanCuota'] = (id) => {
    const s = ref.current;
    const loan = s.loans.find((l) => l.id === id);
    if (!loan) return { ok: false, error: 'Préstamo no encontrado' };
    const acc = s.accounts.find((a) => a.id === 'ca')!;
    if (loan.cuota > acc.saldo) return { ok: false, error: 'Saldo insuficiente en ' + acc.tipo };

    const pagadas = loan.cuotasPagadas + 1;
    const cancelado = pagadas >= loan.cuotasTotal;
    const { receipt, opCounter } = makeReceipt(s, 'Pago de cuota', loan.cuota, 'Gs', [
      ['Préstamo', loan.nombre],
      ['Cuota', pagadas + ' de ' + loan.cuotasTotal],
      ['Cuenta de débito', acc.tipo + ' · ' + acc.numero],
      ...(cancelado ? ([['Estado', '¡Préstamo cancelado! 🎉']] as [string, string][]) : []),
    ]);
    commit({
      ...s,
      opCounter,
      accounts: debit(s, 'ca', loan.cuota),
      loans: cancelado ? s.loans.filter((l) => l.id !== id) : s.loans.map((l) => (l.id === id ? { ...l, cuotasPagadas: pagadas } : l)),
      movements: [mov('ca', 'Cuota ' + pagadas + '/' + loan.cuotasTotal + ' — ' + loan.nombre, 'Préstamos', -loan.cuota, 'Gs', '⊕'), ...s.movements],
      notifs: [notif(cancelado ? '¡Cancelaste tu ' + loan.nombre + '! 🎉' : 'Pagaste la cuota ' + pagadas + ' de tu préstamo.'), ...s.notifs],
    });
    return { ok: true, receipt };
  };

  const requestLoan: BankContextValue['requestLoan'] = ({ monto, meses, token }) => {
    const tokenVal = validateToken(token);
    if (!tokenVal.ok) return { ok: false, error: tokenVal.error };

    const s = ref.current;
    if (!s.preAprobado) return { ok: false, error: 'No tenés ofertas disponibles' };
    if (monto < 1000000 || monto > s.preAprobado.monto) return { ok: false, error: 'Monto fuera del rango pre-aprobado' };

    const cuota = cuotaFrancesa(monto, s.preAprobado.tna, meses);
    const loan: Loan = { id: randomId(), nombre: 'Préstamo personal', monto, cuota, cuotasTotal: meses, cuotasPagadas: 0, tna: s.preAprobado.tna };
    const { receipt, opCounter } = makeReceipt(s, 'Préstamo desembolsado', monto, 'Gs', [
      ['Plazo', meses + ' cuotas de ₲ ' + cuota.toLocaleString('es-PY')],
      ['TNA', s.preAprobado.tna + '% · CFT 27,4%'],
      ['Acreditado en', 'Caja de ahorro · ES 0012-4458-9'],
      ['Autorización', 'Token Seguro Digital'],
    ]);
    commit({
      ...s,
      opCounter,
      accounts: credit(s, 'ca', monto),
      loans: [...s.loans, loan],
      preAprobado: null,
      movements: [mov('ca', 'Desembolso préstamo personal', 'Préstamos', monto, 'Gs', '⊕'), ...s.movements],
      notifs: [notif('Se acreditó tu préstamo de ₲ ' + monto.toLocaleString('es-PY') + '.'), ...s.notifs],
    });
    return { ok: true, receipt };
  };

  // ---------- CAJITAS DE AHORRO (Savings pockets) ----------

  const createPocket: BankContextValue['createPocket'] = ({ nombre, montoMeta }) => {
    const s = ref.current;
    const newPocket: SavingsPocket = {
      id: 'p-' + randomId(),
      nombre: nombre.trim(),
      montoMeta,
      montoActual: 0,
      fechaCreacion: Date.now(),
    };
    commit({
      ...s,
      pockets: [...s.pockets, newPocket],
      notifs: [notif(`Creaste la meta de ahorro "${nombre.trim()}" con objetivo de ₲ ${montoMeta.toLocaleString('es-PY')}.`), ...s.notifs],
    });
  };

  const addMoneyToPocket: BankContextValue['addMoneyToPocket'] = (id, amount, fromAccountId) => {
    const s = ref.current;
    const pocket = s.pockets.find((p) => p.id === id);
    const acc = s.accounts.find((a) => a.id === fromAccountId);
    
    if (!pocket || !acc) return { ok: false, error: 'Datos de la meta u origen inválidos' };
    if (amount <= 0) return { ok: false, error: 'Ingresá un monto mayor a cero' };
    if (amount > acc.saldo) return { ok: false, error: `Saldo insuficiente en ${acc.tipo}` };

    const updatedPockets = s.pockets.map((p) => 
      p.id === id ? { ...p, montoActual: p.montoActual + amount } : p
    );

    const { receipt, opCounter } = makeReceipt(s, 'Ahorro programado', amount, 'Gs', [
      ['Meta destino', pocket.nombre],
      ['Cuenta de origen', acc.tipo],
      ['Monto transferido', '₲ ' + amount.toLocaleString('es-PY')],
      ['Total ahorrado', '₲ ' + (pocket.montoActual + amount).toLocaleString('es-PY')],
    ]);

    commit({
      ...s,
      opCounter,
      accounts: debit(s, fromAccountId, amount),
      pockets: updatedPockets,
      movements: [mov(fromAccountId, `Envío a caja de ahorro: ${pocket.nombre}`, 'Ahorro', -amount, acc.cur, '💼'), ...s.movements],
      notifs: [notif(`Sumaste ₲ ${amount.toLocaleString('es-PY')} a tu meta "${pocket.nombre}".`), ...s.notifs],
    });

    return { ok: true, receipt };
  };

  const withdrawMoneyFromPocket: BankContextValue['withdrawMoneyFromPocket'] = (id, amount, toAccountId) => {
    const s = ref.current;
    const pocket = s.pockets.find((p) => p.id === id);
    const acc = s.accounts.find((a) => a.id === toAccountId);

    if (!pocket || !acc) return { ok: false, error: 'Datos de la meta o destino inválidos' };
    if (amount <= 0) return { ok: false, error: 'Ingresá un monto mayor a cero' };
    if (amount > pocket.montoActual) return { ok: false, error: 'Monto supera el saldo actual de la cajita' };

    const updatedPockets = s.pockets.map((p) => 
      p.id === id ? { ...p, montoActual: p.montoActual - amount } : p
    );

    const { receipt, opCounter } = makeReceipt(s, 'Retiro de ahorro', amount, 'Gs', [
      ['Meta origen', pocket.nombre],
      ['Cuenta destino', acc.tipo],
      ['Monto retirado', '₲ ' + amount.toLocaleString('es-PY')],
      ['Restante en meta', '₲ ' + (pocket.montoActual - amount).toLocaleString('es-PY')],
    ]);

    commit({
      ...s,
      opCounter,
      accounts: credit(s, toAccountId, amount),
      pockets: updatedPockets,
      movements: [mov(toAccountId, `Retiro de ahorro: ${pocket.nombre}`, 'Ahorro', amount, acc.cur, '💼'), ...s.movements],
      notifs: [notif(`Retiraste ₲ ${amount.toLocaleString('es-PY')} de tu meta "${pocket.nombre}".`), ...s.notifs],
    });

    return { ok: true, receipt };
  };

  const deletePocket: BankContextValue['deletePocket'] = (id, toAccountId) => {
    const s = ref.current;
    const pocket = s.pockets.find((p) => p.id === id);
    if (!pocket) return;

    let updatedAccounts = s.accounts;
    let updatedMovements = s.movements;

    if (pocket.montoActual > 0) {
      updatedAccounts = credit(s, toAccountId, pocket.montoActual);
      updatedMovements = [mov(toAccountId, `Reintegro por eliminación de meta: ${pocket.nombre}`, 'Ahorro', pocket.montoActual, 'Gs', '💼'), ...s.movements];
    }

    commit({
      ...s,
      accounts: updatedAccounts,
      pockets: s.pockets.filter((p) => p.id !== id),
      movements: updatedMovements,
      notifs: [notif(`Eliminaste la meta "${pocket.nombre}". Se reintegró ₲ ${pocket.montoActual.toLocaleString('es-PY')} a tu cuenta.`), ...s.notifs],
    });
  };

  // ---------- CAMBIO DE DIVISAS (Gs ⇄ USD) ----------

  const exchangeCurrency: BankContextValue['exchangeCurrency'] = ({ fromId, toId, amountFrom, amountTo, rate, token }) => {
    const tokenVal = validateToken(token);
    if (!tokenVal.ok) return { ok: false, error: tokenVal.error };

    const s = ref.current;
    const accFrom = s.accounts.find((a) => a.id === fromId);
    const accTo = s.accounts.find((a) => a.id === toId);

    if (!accFrom || !accTo) return { ok: false, error: 'Cuentas de cambio inválidas' };
    if (amountFrom > accFrom.saldo) return { ok: false, error: `Saldo insuficiente en ${accFrom.tipo}` };

    const isBuyUsd = accTo.cur === 'USD'; // Compra dólares (vende Guaraníes)
    const opTipo = isBuyUsd ? 'Compra de dólares' : 'Venta de dólares';

    const { receipt, opCounter } = makeReceipt(s, opTipo, isBuyUsd ? amountTo : amountFrom, 'USD', [
      ['Operación', opTipo],
      ['Tipo de cambio', `₲ ${rate.toLocaleString('es-PY')} por USD`],
      ['Entregado', fmt(amountFrom, accFrom.cur)],
      ['Acreditado', fmt(amountTo, accTo.cur)],
      ['Debitado de', accFrom.tipo],
      ['Acreditado en', accTo.tipo],
      ['Autorización', 'Token Seguro Digital'],
    ]);

    const updatedFrom = debit(s, fromId, amountFrom);
    const updatedBoth = credit({ ...s, accounts: updatedFrom }, toId, amountTo);

    commit({
      ...s,
      opCounter,
      accounts: updatedBoth,
      movements: [
        mov(fromId, `Cambio de divisas — ${opTipo}`, 'Cambio', -amountFrom, accFrom.cur, '💵'),
        mov(toId, `Cambio de divisas — ${opTipo}`, 'Cambio', amountTo, accTo.cur, '💵'),
        ...s.movements
      ],
      notifs: [
        notif(`Operación exitosa: ${opTipo} de ${isBuyUsd ? fmt(amountTo, 'USD') : fmt(amountFrom, 'Gs')}.`),
        ...s.notifs
      ],
    });

    return { ok: true, receipt };
  };

  // ---------- TRANSFERENCIAS PROGRAMADAS ----------

  const scheduleTransfer: BankContextValue['scheduleTransfer'] = ({ fromId, to, amount, concept, fechaProgramada }) => {
    const s = ref.current;
    const acc = s.accounts.find((a) => a.id === fromId);
    if (!acc) return { ok: false, error: 'Elegí una cuenta de origen' };
    if (!to || to.trim().length < 3) return { ok: false, error: 'Ingresá un CBU o alias válido' };
    if (amount <= 0) return { ok: false, error: 'Ingresá un monto válido' };
    if (amount > acc.saldo) return { ok: false, error: `Saldo insuficiente en ${acc.tipo}` };
    
    // Verificar fecha futura
    const todayStr = new Date().toISOString().split('T')[0];
    if (fechaProgramada <= todayStr) return { ok: false, error: 'La fecha programada debe ser en el futuro.' };

    const newSched: ScheduledTransfer = {
      id: 'sch-' + randomId(),
      fromId,
      to: to.trim(),
      amount,
      concept: concept.trim() || 'Varios',
      fechaProgramada,
    };

    const { receipt, opCounter } = makeReceipt(s, 'Transferencia programada', amount, acc.cur, [
      ['Desde', acc.tipo + ' · ' + acc.numero],
      ['Para', to.trim()],
      ['Concepto', concept.trim() || 'Varios'],
      ['Fecha de ejecución', fechaProgramada],
      ['Estado', 'Programado (espera de fondos en fecha)'],
    ]);

    commit({
      ...s,
      opCounter,
      scheduledTransfers: [...s.scheduledTransfers, newSched],
      notifs: [notif(`Programaste una transferencia a ${to.trim()} para el ${fechaProgramada}.`), ...s.notifs],
    });

    return { ok: true, receipt };
  };

  const cancelScheduledTransfer: BankContextValue['cancelScheduledTransfer'] = (id) => {
    const s = ref.current;
    const item = s.scheduledTransfers.find((x) => x.id === id);
    if (!item) return;

    commit({
      ...s,
      scheduledTransfers: s.scheduledTransfers.filter((x) => x.id !== id),
      notifs: [notif(`Cancelaste la transferencia programada de ₲ ${item.amount.toLocaleString('es-PY')} para ${item.to}.`), ...s.notifs],
    });
  };

  // ---------- PANEL DE GESTION STAFF (Employee Actions) ----------

  const addAdminRequest: BankContextValue['addAdminRequest'] = (req) => {
    const s = ref.current;
    const newReq: AdminRequest = {
      ...req,
      id: 'req-' + randomId(),
      clientName: s.profile.nombre,
      fecha: Date.now(),
      estado: 'Pendiente',
    };
    commit({
      ...s,
      adminRequests: [newReq, ...s.adminRequests],
      notifs: [notif(`Tu solicitud de ${req.tipo} ha sido ingresada para revisión del staff.`), ...s.notifs],
    });
  };

  const resolveAdminRequest: BankContextValue['resolveAdminRequest'] = (id, action) => {
    const s = ref.current;
    const req = s.adminRequests.find((r) => r.id === id);
    if (!req || req.estado !== 'Pendiente') return;

    // Clonar las listas necesarias para modificaciones dinámicas si se aprueba
    let updatedCards = [...s.cards];
    let updatedAccounts = [...s.accounts];
    let updatedLoans = [...s.loans];
    let updatedMovements = [...s.movements];
    let updatedNotifs = [...s.notifs];

    if (action === 'Aprobado') {
      // Aplicar los efectos reales al estado del cliente
      if (req.tipo === 'Aumento Límite' && req.referenceId && req.monto) {
        updatedCards = s.cards.map((c) => 
          c.id === req.referenceId ? { ...c, limite: (c.limite || 0) + req.monto! } : c
        );
        updatedNotifs.unshift(notif(`¡Aprobado! Tu límite de tarjeta ha aumentado en ₲ ${req.monto.toLocaleString('es-PY')}.`));
      } 
      else if (req.tipo === 'Tarjeta Adicional') {
        const last4 = String(1000 + Math.floor(Math.random() * 9000));
        updatedCards.push({
          id: 'card-' + randomId(),
          red: 'Mastercard',
          nombre: 'Kuara Adicional',
          last4,
          tipo: 'Virtual',
          saldo: 0,
          venc: '08/30',
          bg: 'linear-gradient(135deg,#1E3A8A,#3B82F6)',
          frozen: false,
          exterior: true,
        });
        updatedNotifs.unshift(notif(`¡Aprobado! Tu tarjeta adicional terminada en ${last4} fue emitida.`));
      } 
      else if (req.tipo === 'Chequera') {
        updatedNotifs.unshift(notif(`¡Aprobado! Tu chequera de 25 hojas se encuentra lista para retirar en sucursal.`));
      } 
      else if (req.tipo === 'Desconocimiento' && req.referenceId && req.monto) {
        // Reintegrar dinero de consumo desconocido
        updatedAccounts = s.accounts.map((a) => 
          a.id === 'ca' ? { ...a, saldo: a.saldo + req.monto! } : a
        );
        updatedMovements.unshift(mov('ca', `Reintegro por reclamo de consumo resuelto`, 'Cambio', req.monto, 'Gs', '🛡️'));
        updatedNotifs.unshift(notif(`¡Reclamo resuelto! Se reintegró ₲ ${req.monto.toLocaleString('es-PY')} en tu Caja de ahorro.`));
      } 
      else if (req.tipo === 'Préstamo Manual' && req.monto && req.cuotas) {
        // Desembolsar préstamo aprobado manualmente
        const rate = 22; // tna promocional
        const cuotaVal = cuotaFrancesa(req.monto, rate, req.cuotas);
        updatedLoans.push({
          id: 'l-' + randomId(),
          nombre: 'Préstamo Extra Especial',
          monto: req.monto,
          cuota: cuotaVal,
          cuotasTotal: req.cuotas,
          cuotasPagadas: 0,
          tna: rate,
        });
        updatedAccounts = s.accounts.map((a) => 
          a.id === 'ca' ? { ...a, saldo: a.saldo + req.monto! } : a
        );
        updatedMovements.unshift(mov('ca', `Desembolso Préstamo Aprobado Especial`, 'Préstamos', req.monto, 'Gs', '⊕'));
        updatedNotifs.unshift(notif(`¡Aprobado! Préstamo especial de ₲ ${req.monto.toLocaleString('es-PY')} desembolsado en tu cuenta.`));
      }
    } else {
      updatedNotifs.unshift(notif(`Tu solicitud de ${req.tipo} fue rechazada por departamento de riesgos.`));
    }

    commit({
      ...s,
      adminRequests: s.adminRequests.map((r) => r.id === id ? { ...r, estado: action } : r),
      cards: updatedCards,
      accounts: updatedAccounts,
      loans: updatedLoans,
      movements: updatedMovements,
      notifs: updatedNotifs,
    });
  };

  const value: BankContextValue = {
    state,
    tokenCode,
    tokenTimeLeft,
    login: () => {
      const s = ref.current;
      const nowStr = new Date().toLocaleString('es-PY');
      const updatedLogs = [...s.sessionLogs, nowStr];
      const loginAlert = {
        id: randomId(),
        ts: Date.now(),
        text: 'Alerta de seguridad: Se registró un nuevo inicio de sesión exitoso desde el dispositivo web.',
        read: false
      };
      commit({
        ...s,
        logged: true,
        sessionLogs: updatedLogs,
        notifs: [loginAlert, ...s.notifs]
      });
    },
    logout: () => commit({ ...ref.current, logged: false }),
    resetDemo: () => {
      localStorage.removeItem(STORAGE_KEY);
      commit(seed());
    },
    markNotifsRead: () => commit({ ...ref.current, notifs: ref.current.notifs.map((n) => ({ ...n, read: true })) }),
    transfer,
    payService,
    payVencimiento,
    qrPay,
    payCard,
    toggleFrozen,
    toggleExterior,
    createVirtualCard,
    createPlazoFijo,
    rescatarPlazo,
    payLoanCuota,
    requestLoan,
    updateProfile: (patch) => commit({ ...ref.current, profile: { ...ref.current.profile, ...patch } }),
    
    // NUEVAS
    createPocket,
    addMoneyToPocket,
    withdrawMoneyFromPocket,
    deletePocket,
    exchangeCurrency,
    scheduleTransfer,
    cancelScheduledTransfer,
    addAdminRequest,
    resolveAdminRequest,
    toggleAutoToken: () => {
      const s = ref.current;
      commit({ ...s, autoToken: !s.autoToken });
    },
    unifySudamerisAccount: (oldAccountNumber) => {
      const s = ref.current;
      const alreadyUnified = s.movements.some((m) => m.d.startsWith('Unificación de Fondos — Ex-Sudameris'));
      if (alreadyUnified) {
        return { ok: false, error: 'Ya has unificado tu cuenta de Sudameris anteriormente.' };
      }

      const amount = 4500000;
      const { receipt, opCounter } = makeReceipt(s, 'Unificación de cuentas', amount, 'Gs', [
        ['Trámite', 'Unificación de Cuentas por Fusión'],
        ['Cuenta origen (Sudameris)', oldAccountNumber.trim()],
        ['Cuenta destino (Kuara)', 'Caja de ahorro · ES 0012-4458-9'],
        ['Monto transferido', '₲ 4.500.000'],
        ['Beneficios otorgados', 'Mantenimiento bonificado de por vida en Visa Black'],
        ['Estado', 'Aprobado e inmediato'],
      ]);

      commit({
        ...s,
        opCounter,
        accounts: s.accounts.map((a) => (a.id === 'ca' ? { ...a, saldo: a.saldo + amount } : a)),
        movements: [
          { id: randomId(), accountId: 'ca', d: `Unificación de Fondos — Ex-Sudameris ${oldAccountNumber.trim()}`, c: 'Ingreso', ts: Date.now(), m: amount, cur: 'Gs', ic: '🏛️' },
          ...s.movements
        ],
        notifs: [
          { id: randomId(), ts: Date.now(), text: `¡Felicidades! Se unificó tu cuenta Sudameris ${oldAccountNumber.trim()} y se acreditaron ₲ 4.500.000 con éxito.`, read: false },
          ...s.notifs
        ],
      });

      return { ok: true, receipt };
    },
    updateLimits: (limits) => {
      const s = ref.current;
      commit({ ...s, limits });
    },
    addTicketSoporte: (ticket) => {
      const s = ref.current;
      const newTicket: TicketSoporte = {
        id: 't-' + randomId(),
        tipo: ticket.tipo,
        detalle: ticket.detalle,
        fecha: Date.now(),
        estado: 'Pendiente'
      };
      commit({
        ...s,
        ticketsSoporte: [newTicket, ...s.ticketsSoporte],
        notifs: [notif(`Ingresaste un nuevo trámite de ${ticket.tipo}. Podés seguir su estado desde la Central de Trámites.`), ...s.notifs]
      });
    }
  };

  return <BankContext.Provider value={value}>{children}</BankContext.Provider>;
}

export function useBank() {
  const ctx = useContext(BankContext);
  if (!ctx) throw new Error('useBank must be used within BankProvider');
  return ctx;
}
