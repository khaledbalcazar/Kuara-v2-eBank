import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncRoute, ApiError } from '../middleware/errorHandler.js';
import { nextOpNumber, notify } from '../lib/audit.js';

export const sipRouter = Router();
sipRouter.use(requireAuth);

function randomCode(prefix: string): string {
  return prefix + '-' + Math.random().toString(36).slice(2, 8).toUpperCase();
}

sipRouter.get(
  '/',
  asyncRoute(async (req, res) => {
    const [accounts, requests] = await Promise.all([
      prisma.account.findMany({ where: { userId: req.userId! } }),
      prisma.paymentRequest.findMany({ where: { userId: req.userId! }, orderBy: { fecha: 'desc' } }),
    ]);
    res.json({ accounts, paymentRequests: requests });
  }),
);

const aliasSchema = z.object({
  accountId: z.string(),
  alias: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9.]{4,20}$/, 'El alias debe tener 4-20 caracteres: minúsculas, números y puntos'),
});

sipRouter.patch(
  '/alias',
  asyncRoute(async (req, res) => {
    const body = aliasSchema.parse(req.body);
    const account = await prisma.account.findFirst({ where: { id: body.accountId, userId: req.userId! } });
    if (!account) throw new ApiError(404, 'Cuenta no encontrada');

    const taken = await prisma.account.findUnique({ where: { alias: body.alias } });
    if (taken && taken.id !== account.id) throw new ApiError(409, 'Ese alias ya está en uso por otra cuenta');

    const updated = await prisma.account.update({ where: { id: account.id }, data: { alias: body.alias } });
    res.json(updated);
  }),
);

const pagameSchema = z.object({
  accountId: z.string(),
  monto: z.number().positive(),
  concepto: z.string().trim().min(1),
  deudor: z.string().trim().min(1),
});

sipRouter.post(
  '/pagame',
  asyncRoute(async (req, res) => {
    const body = pagameSchema.parse(req.body);
    const account = await prisma.account.findFirst({ where: { id: body.accountId, userId: req.userId! } });
    if (!account) throw new ApiError(404, 'Cuenta no encontrada');

    const created = await prisma.paymentRequest.create({
      data: {
        userId: req.userId!,
        accountId: body.accountId,
        codigo: randomCode('SIP'),
        monto: body.monto,
        concepto: body.concepto,
        deudor: body.deudor,
      },
    });
    res.status(201).json(created);
  }),
);

sipRouter.post(
  '/pagame/:id/cancelar',
  asyncRoute(async (req, res) => {
    const request = await prisma.paymentRequest.findFirst({ where: { id: req.params.id, userId: req.userId! } });
    if (!request || request.estado !== 'Pendiente') throw new ApiError(404, 'Solicitud no disponible');
    await prisma.paymentRequest.update({ where: { id: request.id }, data: { estado: 'Cancelado' } });
    res.status(204).end();
  }),
);

/** Paga una solicitud "Pagame" ajena a partir de su código, debitando la cuenta propia elegida. */
const payRequestSchema = z.object({ codigo: z.string().trim(), fromAccountId: z.string() });

sipRouter.post(
  '/pagame/pagar',
  asyncRoute(async (req, res) => {
    const body = payRequestSchema.parse(req.body);
    const userId = req.userId!;

    const receipt = await prisma.$transaction(async (tx) => {
      const request = await tx.paymentRequest.findUnique({ where: { codigo: body.codigo.trim().toUpperCase() } });
      if (!request || request.estado !== 'Pendiente') throw new ApiError(404, 'Código Pagame no válido o ya procesado');
      if (request.userId === userId) throw new ApiError(400, 'No podés pagar tu propia solicitud');

      const fromAcc = await tx.account.findFirst({ where: { id: body.fromAccountId, userId } });
      const toAcc = await tx.account.findUnique({ where: { id: request.accountId } });
      if (!fromAcc || !toAcc) throw new ApiError(404, 'Cuentas inválidas');
      if (request.monto > fromAcc.saldo) throw new ApiError(400, `Saldo insuficiente en ${fromAcc.tipo}`);

      await tx.account.update({ where: { id: fromAcc.id }, data: { saldo: { decrement: request.monto } } });
      await tx.account.update({ where: { id: toAcc.id }, data: { saldo: { increment: request.monto } } });
      await tx.movement.create({
        data: { accountId: fromAcc.id, d: `Pagame — ${request.concepto}`, c: 'SIP', m: -request.monto, cur: fromAcc.cur, ic: '⚡' },
      });
      await tx.movement.create({
        data: { accountId: toAcc.id, d: `Cobro Pagame — ${request.concepto}`, c: 'SIP', m: request.monto, cur: toAcc.cur, ic: '⚡' },
      });
      await tx.paymentRequest.update({ where: { id: request.id }, data: { estado: 'Pagado' } });

      const nro = await nextOpNumber(tx, userId);
      await notify(tx, request.userId, `Te pagaron tu solicitud "${request.concepto}" por ${request.monto.toLocaleString('es-PY')} ${toAcc.cur}.`);
      await notify(tx, userId, `Pagaste la solicitud "${request.concepto}".`);

      return {
        nro,
        tipo: 'Pago SIP (Pagame)',
        ts: Date.now(),
        monto: request.monto,
        cur: fromAcc.cur,
        detalle: [
          ['Concepto', request.concepto],
          ['Código', request.codigo],
          ['Cuenta de débito', fromAcc.tipo + ' · ' + fromAcc.numero],
          ['Red', 'SIP · Pagos Instantáneos BCP'],
        ],
      };
    });

    res.json({ ok: true, receipt });
  }),
);
