import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const DAY = 24 * 60 * 60 * 1000;

function at(daysAgo: number, h = 12, min = 0): Date {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(h, min, 0, 0);
  return d;
}

async function main() {
  const staffPassword = await bcrypt.hash('staff1234', 12);
  await prisma.user.upsert({
    where: { email: 'staff@kuara.com.py' },
    update: {},
    create: {
      email: 'staff@kuara.com.py',
      passwordHash: staffPassword,
      role: 'staff',
      nombre: 'Kuara Staff',
      inicial: 'KS',
      doc: '0.000.000',
      nivel: 'Staff',
    },
  });

  const demoPassword = await bcrypt.hash('demo1234', 12);
  const demo = await prisma.user.upsert({
    where: { email: 'demo@kuara.com.py' },
    update: {},
    create: {
      email: 'demo@kuara.com.py',
      passwordHash: demoPassword,
      nombre: 'KHALED NAHUM FARID BALCAZAR BALCAZAR',
      inicial: 'KB',
      doc: '7.839.240',
      tel: '+595 981 445 812',
      dir: 'Asunción, PY',
      nivel: 'Kuara Black',
      biometria: true,
      opCounter: 1042,
    },
  });

  const existingAccounts = await prisma.account.count({ where: { userId: demo.id } });
  if (existingAccounts > 0) {
    console.log('Demo user already seeded, skipping data seed.');
    return;
  }

  const [ca, , usd] = await Promise.all([
    prisma.account.create({ data: { userId: demo.id, tipo: 'Caja de ahorro', numero: 'ES 0012-4458-9', saldo: 12840500, cur: 'Gs' } }),
    prisma.account.create({ data: { userId: demo.id, tipo: 'Cuenta corriente', numero: 'ES 0012-4459-0', saldo: 3920000, cur: 'Gs' } }),
    prisma.account.create({ data: { userId: demo.id, tipo: 'Cuenta en dólares', numero: 'ES 0012-9981-2', saldo: 2450.75, cur: 'USD' } }),
  ]);
  const cc = await prisma.account.findFirstOrThrow({ where: { userId: demo.id, tipo: 'Cuenta corriente' } });

  await prisma.movement.createMany({
    data: [
      { accountId: ca.id, d: 'Supermercado Stock', c: 'Compras', ts: at(0, 14, 20), m: -185400, cur: 'Gs', ic: '🛒' },
      { accountId: ca.id, d: 'Transferencia recibida — Juan P.', c: 'Ingreso', ts: at(0, 9, 5), m: 1200000, cur: 'Gs', ic: '↓' },
      { accountId: ca.id, d: 'ANDE — Factura de luz', c: 'Servicios', ts: at(1, 18, 42), m: -342000, cur: 'Gs', ic: '⚡' },
      { accountId: ca.id, d: 'Netflix', c: 'Suscripciones', ts: at(2, 10, 12), m: -55000, cur: 'Gs', ic: '▶' },
      { accountId: ca.id, d: 'Sueldo — Tech Solutions SA', c: 'Ingreso', ts: at(5, 8, 0), m: 6500000, cur: 'Gs', ic: '💼' },
      { accountId: ca.id, d: 'Farmacenter', c: 'Salud', ts: at(6, 17, 40), m: -98700, cur: 'Gs', ic: '💊' },
      { accountId: cc.id, d: 'Recarga Tigo', c: 'Servicios', ts: at(7, 12, 0), m: -50000, cur: 'Gs', ic: '📱' },
      { accountId: cc.id, d: 'Cafetería Kaffee', c: 'Gastronomía', ts: at(8, 9, 30), m: -42000, cur: 'Gs', ic: '☕' },
      { accountId: usd.id, d: 'Compra de dólares', c: 'Cambio', ts: at(9, 11, 0), m: 450, cur: 'USD', ic: '💵' },
      { accountId: ca.id, d: 'Sueldo — Tech Solutions SA', c: 'Ingreso', ts: at(35, 8, 0), m: 6500000, cur: 'Gs', ic: '💼' },
      { accountId: ca.id, d: 'Alquiler — Dpto Villa Morra', c: 'Vivienda', ts: at(38, 10, 0), m: -2800000, cur: 'Gs', ic: '🏠' },
    ],
  });

  await prisma.card.createMany({
    data: [
      {
        userId: demo.id,
        red: 'VISA',
        nombre: 'Kuara Black',
        last4: '4417',
        tipo: 'Crédito',
        saldo: 2480000,
        limite: 15000000,
        cierre: '28/07',
        venc: '12/29',
        bg: 'linear-gradient(135deg,#17121F,#3a2d4d)',
        exterior: true,
      },
      {
        userId: demo.id,
        red: 'Mastercard',
        nombre: 'Kuara Débito',
        last4: '8820',
        tipo: 'Débito',
        saldo: 0,
        venc: '08/28',
        bg: 'linear-gradient(135deg,#FF5A36,#FF8A4C)',
      },
    ],
  });

  await prisma.plazoFijo.createMany({
    data: [
      { userId: demo.id, monto: 15000000, dias: 90, tna: 15, inicio: at(28), vence: new Date(at(28).getTime() + 90 * DAY), estado: 'Activo' },
      { userId: demo.id, monto: 10000000, dias: 30, tna: 12.5, inicio: at(12), vence: new Date(at(12).getTime() + 30 * DAY), estado: 'Activo' },
    ],
  });

  await prisma.loan.create({
    data: { userId: demo.id, nombre: 'Préstamo personal', monto: 8400000, cuota: 548900, cuotasTotal: 36, cuotasPagadas: 11, tna: 24 },
  });

  await prisma.preAprobado.create({ data: { userId: demo.id, monto: 25000000, tna: 24, maxCuotas: 48 } });

  await prisma.vencimiento.createMany({
    data: [
      { userId: demo.id, ic: '⚡', nombre: 'ANDE — Julio', vence: 'Vence 15/07', monto: 342000 },
      { userId: demo.id, ic: '💧', nombre: 'ESSAP — Julio', vence: 'Vence 18/07', monto: 128500 },
      { userId: demo.id, ic: '📺', nombre: 'Tigo Star', vence: 'Vence 22/07', monto: 189000 },
    ],
  });

  await prisma.notif.createMany({
    data: [
      { userId: demo.id, ts: at(0, 9, 5), text: 'Recibiste ₲ 1.200.000 de Juan P.', read: false },
      { userId: demo.id, ts: at(1, 18, 42), text: 'Pagaste tu factura de ANDE (₲ 342.000).', read: true },
      { userId: demo.id, ts: at(5, 8, 1), text: 'Tu sueldo de Tech Solutions SA fue acreditado.', read: true },
    ],
  });

  await prisma.pocket.createMany({
    data: [
      { userId: demo.id, nombre: 'Vacaciones Encarnación', montoMeta: 5000000, montoActual: 1500000, fechaCreacion: at(15) },
      { userId: demo.id, nombre: 'Cambio de notebook', montoMeta: 8000000, montoActual: 3000000, fechaCreacion: at(5) },
    ],
  });

  console.log('Seed completado. Login demo: demo@kuara.com.py / demo1234 — Staff: staff@kuara.com.py / staff1234');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
