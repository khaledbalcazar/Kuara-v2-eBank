import { createContext, useContext } from 'react';
import type { Currency } from '../lib/format';

// ==================== Tipos ====================

export interface Account {
  id: string;
  tipo: string;
  numero: string;
  saldo: number;
  cur: Currency;
  alias?: string;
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
  role: 'cliente' | 'staff';
  tipoCuenta: 'personal' | 'empresa';
  razonSocial?: string;
  ruc?: string;
  puntosKuara: number;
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
export type VoidResult = { ok: true } | { ok: false; error: string };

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

export interface BankState {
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

export interface LoginArgs {
  identifier: string; // email o número de documento
  password: string;
}

export interface BankContextValue {
  state: BankState;
  loading: boolean;
  tokenCode: string;
  tokenTimeLeft: number;
  isRemote: boolean;
  /** Refresca el estado compartido (cuentas, movimientos, etc.) desde el backend. Pensado para páginas que mutan datos llamando directamente a la API en vez de pasar por una acción de este contexto. No-op en modo demo local. */
  refresh: () => Promise<void>;
  login: (args: LoginArgs) => Promise<VoidResult>;
  register: (args: {
    nombre: string;
    doc: string;
    email: string;
    password: string;
    tel?: string;
    tipoCuenta?: 'personal' | 'empresa';
    razonSocial?: string;
    ruc?: string;
  }) => Promise<VoidResult>;
  logout: () => void;
  resetDemo: () => void;
  markNotifsRead: () => void;
  transfer: (args: { fromId: string; to: string; amount: number; concept: string; token?: string }) => Promise<OpResult>;
  payService: (args: { icon: string; nombre: string; ref: string; amount: number; fromId?: string; token?: string }) => Promise<OpResult>;
  payVencimiento: (id: string, token?: string) => Promise<OpResult>;
  qrPay: (args: { merchant: string; amount: number; fromId?: string; token?: string }) => Promise<OpResult>;
  payCard: (args: { cardId: string; amount: number; fromId: string; token?: string }) => Promise<OpResult>;
  toggleFrozen: (cardId: string) => void;
  toggleExterior: (cardId: string) => void;
  createVirtualCard: () => Promise<Card>;
  createPlazoFijo: (args: { monto: number; dias: number; tna: number; token?: string }) => Promise<OpResult>;
  rescatarPlazo: (id: string) => Promise<OpResult>;
  payLoanCuota: (id: string) => Promise<OpResult>;
  requestLoan: (args: { monto: number; meses: number; token?: string }) => Promise<OpResult>;
  updateProfile: (patch: Partial<Profile>) => void;

  createPocket: (args: { nombre: string; montoMeta: number }) => void;
  addMoneyToPocket: (id: string, amount: number, fromAccountId: string) => Promise<OpResult>;
  withdrawMoneyFromPocket: (id: string, amount: number, toAccountId: string) => Promise<OpResult>;
  deletePocket: (id: string, toAccountId: string) => void;

  exchangeCurrency: (args: { fromId: string; toId: string; amountFrom: number; amountTo: number; rate: number; token?: string }) => Promise<OpResult>;

  scheduleTransfer: (args: { fromId: string; to: string; amount: number; concept: string; fechaProgramada: string }) => Promise<OpResult>;
  cancelScheduledTransfer: (id: string) => void;

  addAdminRequest: (req: Omit<AdminRequest, 'id' | 'fecha' | 'estado' | 'clientName'>) => void;
  resolveAdminRequest: (id: string, action: 'Aprobado' | 'Rechazado') => void;
  toggleAutoToken: () => void;
  updateLimits: (limits: { dailyGs: number; monthlyGs: number; dailyUsd: number; monthlyUsd: number }) => void;
  addTicketSoporte: (ticket: Omit<TicketSoporte, 'id' | 'fecha' | 'estado'>) => void;
}

export const BankContext = createContext<BankContextValue | null>(null);

export function useBank() {
  const ctx = useContext(BankContext);
  if (!ctx) throw new Error('useBank must be used within BankProvider');
  return ctx;
}
