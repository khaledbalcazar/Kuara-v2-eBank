import { prisma } from '../db.js';

const DAY = 24 * 60 * 60 * 1000;

/** Starter kit for a freshly registered user: one Gs savings account, a debit card, and a pre-approved loan offer — nothing borrowed from another customer's identity. */
export async function seedNewUser(userId: string) {
  const suffix = Math.floor(1000 + Math.random() * 9000);
  await prisma.account.create({
    data: { userId, tipo: 'Caja de ahorro', numero: `ES 0012-${suffix}-0`, saldo: 250000, cur: 'Gs' },
  });
  await prisma.card.create({
    data: {
      userId,
      red: 'Mastercard',
      nombre: 'Kuara Débito',
      last4: String(1000 + Math.floor(Math.random() * 9000)),
      tipo: 'Débito',
      saldo: 0,
      venc: '08/30',
      bg: 'linear-gradient(135deg,#FF5A36,#FF8A4C)',
    },
  });
  await prisma.preAprobado.create({
    data: { userId, monto: 10000000, tna: 24, maxCuotas: 36 },
  });
  await prisma.vencimiento.createMany({
    data: [
      { userId, ic: '⚡', nombre: 'ANDE — este mes', vence: `Vence ${new Date(Date.now() + 5 * DAY).toLocaleDateString('es-PY')}`, monto: 250000 },
      { userId, ic: '💧', nombre: 'ESSAP — este mes', vence: `Vence ${new Date(Date.now() + 8 * DAY).toLocaleDateString('es-PY')}`, monto: 95000 },
    ],
  });
  await prisma.notif.create({
    data: { userId, text: '¡Bienvenido/a a Kuara! Tu cuenta fue creada con éxito.' },
  });
}

/** Starter kit for a newly registered company: a business checking account in Gs and one in USD, no consumer products (loans/pockets don't make sense here yet). */
export async function seedNewEmpresaUser(userId: string) {
  const suffix = Math.floor(1000 + Math.random() * 9000);
  await prisma.account.create({
    data: { userId, tipo: 'Cuenta corriente empresarial', numero: `EM 0012-${suffix}-0`, saldo: 0, cur: 'Gs' },
  });
  await prisma.account.create({
    data: { userId, tipo: 'Cuenta corriente USD empresarial', numero: `EM 0012-${suffix}-1`, saldo: 0, cur: 'USD' },
  });
  await prisma.card.create({
    data: {
      userId,
      red: 'Mastercard',
      nombre: 'Kuara Empresarial',
      last4: String(1000 + Math.floor(Math.random() * 9000)),
      tipo: 'Débito',
      saldo: 0,
      venc: '08/30',
      bg: 'linear-gradient(135deg,#0F172A,#1E293B)',
    },
  });
  await prisma.notif.create({
    data: { userId, text: '¡Bienvenida a Kuara Empresas! Tu cuenta corporativa fue creada con éxito.' },
  });
}
