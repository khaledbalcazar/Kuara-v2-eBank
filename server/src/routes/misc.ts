import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncRoute, ApiError } from '../middleware/errorHandler.js';
import { assertSecurityToken } from '../lib/securityToken.js';
import { nextOpNumber, notify } from '../lib/audit.js';

export const miscRouter = Router();
miscRouter.use(requireAuth);

// ---------- Cambio de divisas ----------

const exchangeSchema = z.object({
  fromId: z.string(),
  toId: z.string(),
  amountFrom: z.number().positive(),
  amountTo: z.number().positive(),
  rate: z.number().positive(),
  token: z.string().optional(),
});

miscRouter.post(
  '/exchange',
  asyncRoute(async (req, res) => {
    const body = exchangeSchema.parse(req.body);
    const userId = req.userId!;

    const receipt = await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUniqueOrThrow({ where: { id: userId } });
      assertSecurityToken(user.autoToken, body.token);

      const accFrom = await tx.account.findFirst({ where: { id: body.fromId, userId } });
      const accTo = await tx.account.findFirst({ where: { id: body.toId, userId } });
      if (!accFrom || !accTo) throw new ApiError(404, 'Cuentas de cambio inválidas');
      if (body.amountFrom > accFrom.saldo) throw new ApiError(400, `Saldo insuficiente en ${accFrom.tipo}`);

      const isBuyUsd = accTo.cur === 'USD';
      const opTipo = isBuyUsd ? 'Compra de dólares' : 'Venta de dólares';

      await tx.account.update({ where: { id: accFrom.id }, data: { saldo: { decrement: body.amountFrom } } });
      await tx.account.update({ where: { id: accTo.id }, data: { saldo: { increment: body.amountTo } } });
      await tx.movement.create({
        data: { accountId: accFrom.id, d: `Cambio de divisas — ${opTipo}`, c: 'Cambio', m: -body.amountFrom, cur: accFrom.cur, ic: '💵' },
      });
      await tx.movement.create({
        data: { accountId: accTo.id, d: `Cambio de divisas — ${opTipo}`, c: 'Cambio', m: body.amountTo, cur: accTo.cur, ic: '💵' },
      });
      const nro = await nextOpNumber(tx, userId);
      await notify(tx, userId, `Operación exitosa: ${opTipo}.`);

      return {
        nro,
        tipo: opTipo,
        ts: Date.now(),
        monto: isBuyUsd ? body.amountTo : body.amountFrom,
        cur: 'USD',
        detalle: [
          ['Operación', opTipo],
          ['Tipo de cambio', `₲ ${body.rate.toLocaleString('es-PY')} por USD`],
          ['Debitado de', accFrom.tipo],
          ['Acreditado en', accTo.tipo],
          ['Autorización', 'Token Seguro Digital'],
        ],
      };
    });

    res.json({ ok: true, receipt });
  }),
);

// ---------- Transferencias programadas ----------

const scheduleSchema = z.object({
  fromId: z.string(),
  to: z.string().trim().min(3),
  amount: z.number().positive(),
  concept: z.string().trim().optional().default(''),
  fechaProgramada: z.string(),
});

miscRouter.post(
  '/scheduled-transfers',
  asyncRoute(async (req, res) => {
    const body = scheduleSchema.parse(req.body);
    const userId = req.userId!;

    const acc = await prisma.account.findFirst({ where: { id: body.fromId, userId } });
    if (!acc) throw new ApiError(404, 'Elegí una cuenta de origen');
    if (body.amount > acc.saldo) throw new ApiError(400, `Saldo insuficiente en ${acc.tipo}`);

    const todayStr = new Date().toISOString().split('T')[0];
    if (body.fechaProgramada <= todayStr) throw new ApiError(400, 'La fecha programada debe ser en el futuro.');

    const created = await prisma.scheduledTransfer.create({
      data: { userId, fromId: body.fromId, to: body.to, amount: body.amount, concept: body.concept || 'Varios', fechaProgramada: body.fechaProgramada },
    });
    await prisma.notif.create({ data: { userId, text: `Programaste una transferencia a ${body.to} para el ${body.fechaProgramada}.` } });
    res.status(201).json(created);
  }),
);

miscRouter.delete(
  '/scheduled-transfers/:id',
  asyncRoute(async (req, res) => {
    const userId = req.userId!;
    const item = await prisma.scheduledTransfer.findFirst({ where: { id: req.params.id, userId } });
    if (!item) throw new ApiError(404, 'No encontrada');
    await prisma.scheduledTransfer.delete({ where: { id: item.id } });
    await prisma.notif.create({
      data: { userId, text: `Cancelaste la transferencia programada de ₲ ${item.amount.toLocaleString('es-PY')} para ${item.to}.` },
    });
    res.status(204).end();
  }),
);

// ---------- Tickets de soporte ----------

const ticketSchema = z.object({ tipo: z.string(), detalle: z.string().trim().min(1) });

miscRouter.post(
  '/tickets',
  asyncRoute(async (req, res) => {
    const body = ticketSchema.parse(req.body);
    const ticket = await prisma.ticketSoporte.create({ data: { userId: req.userId!, tipo: body.tipo, detalle: body.detalle } });
    await prisma.notif.create({
      data: { userId: req.userId!, text: `Ingresaste un nuevo trámite de ${body.tipo}. Podés seguir su estado desde la Central de Trámites.` },
    });
    res.status(201).json(ticket);
  }),
);

// ---------- Solicitudes a gestión (admin requests) ----------

const adminReqSchema = z.object({
  tipo: z.string(),
  detalle: z.string().trim().min(1),
  monto: z.number().optional(),
  referenceId: z.string().optional(),
  cuotas: z.number().int().optional(),
});

miscRouter.post(
  '/admin-requests',
  asyncRoute(async (req, res) => {
    const body = adminReqSchema.parse(req.body);
    const user = await prisma.user.findUniqueOrThrow({ where: { id: req.userId! } });
    const created = await prisma.adminRequest.create({
      data: { userId: req.userId!, clientName: user.nombre, ...body },
    });
    await prisma.notif.create({ data: { userId: req.userId!, text: `Tu solicitud de ${body.tipo} ha sido ingresada para revisión del staff.` } });
    res.status(201).json(created);
  }),
);
