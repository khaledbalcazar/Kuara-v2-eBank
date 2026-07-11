import { prisma } from '../db.js';

/** Builds the full aggregate state for a user, shaped like the old client-side BankState so the frontend can swap data sources with minimal churn. */
export async function getFullState(userId: string) {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    include: {
      accounts: { orderBy: { tipo: 'asc' } },
      cards: true,
      plazos: { orderBy: { inicio: 'desc' } },
      loans: true,
      preAprobado: true,
      vencimientos: true,
      notifs: { orderBy: { ts: 'desc' }, take: 100 },
      pockets: true,
      scheduledTransfers: { where: { ejecutada: false } },
      adminRequests: { orderBy: { fecha: 'desc' } },
      ticketsSoporte: { orderBy: { fecha: 'desc' } },
    },
  });

  const movements = await prisma.movement.findMany({
    where: { account: { userId } },
    orderBy: { ts: 'desc' },
    take: 300,
  });

  const sessionLogs = await prisma.sessionLog.findMany({
    where: { userId },
    orderBy: { ts: 'desc' },
    take: 5,
  });

  return {
    profile: {
      nombre: user.nombre,
      inicial: user.inicial,
      email: user.email,
      doc: user.doc,
      tel: user.tel ?? '',
      dir: user.dir ?? '',
      nivel: user.nivel,
      biometria: user.biometria,
      notifPush: user.notifPush,
      role: user.role as 'cliente' | 'staff',
      tipoCuenta: user.tipoCuenta as 'personal' | 'empresa',
      razonSocial: user.razonSocial ?? undefined,
      ruc: user.ruc ?? undefined,
      puntosKuara: user.puntosKuara,
    },
    autoToken: user.autoToken,
    opCounter: user.opCounter,
    limits: {
      dailyGs: user.dailyGs,
      monthlyGs: user.monthlyGs,
      dailyUsd: user.dailyUsd,
      monthlyUsd: user.monthlyUsd,
    },
    accounts: user.accounts.map((a) => ({ id: a.id, tipo: a.tipo, numero: a.numero, saldo: a.saldo, cur: a.cur, alias: a.alias ?? undefined })),
    movements: movements.map((m) => ({
      id: m.id,
      accountId: m.accountId,
      d: m.d,
      c: m.c,
      ts: m.ts.getTime(),
      m: m.m,
      cur: m.cur,
      ic: m.ic,
    })),
    cards: user.cards,
    plazos: user.plazos.map((p) => ({ ...p, inicio: p.inicio.getTime(), vence: p.vence.getTime() })),
    loans: user.loans,
    preAprobado: user.preAprobado
      ? { monto: user.preAprobado.monto, tna: user.preAprobado.tna, maxCuotas: user.preAprobado.maxCuotas }
      : null,
    vencimientos: user.vencimientos,
    notifs: user.notifs.map((n) => ({ id: n.id, ts: n.ts.getTime(), text: n.text, read: n.read })),
    pockets: user.pockets.map((p) => ({ ...p, fechaCreacion: p.fechaCreacion.getTime() })),
    scheduledTransfers: user.scheduledTransfers,
    adminRequests: user.adminRequests.map((r) => ({ ...r, fecha: r.fecha.getTime() })),
    ticketsSoporte: user.ticketsSoporte.map((t) => ({ ...t, fecha: t.fecha.getTime() })),
    // Orden ascendente (más antigua primero) para que el penúltimo elemento sea el login anterior, como en el modo demo local.
    sessionLogs: sessionLogs.reverse().map((s) => s.ts.toLocaleString('es-PY')),
  };
}

export type FullState = Awaited<ReturnType<typeof getFullState>>;
