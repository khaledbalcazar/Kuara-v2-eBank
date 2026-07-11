import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncRoute, ApiError } from '../middleware/errorHandler.js';
import { nextOpNumber, notify } from '../lib/audit.js';

export const pocketsRouter = Router();
pocketsRouter.use(requireAuth);

const createSchema = z.object({ nombre: z.string().trim().min(1), montoMeta: z.number().positive() });

pocketsRouter.post(
  '/',
  asyncRoute(async (req, res) => {
    const body = createSchema.parse(req.body);
    const pocket = await prisma.pocket.create({
      data: { userId: req.userId!, nombre: body.nombre, montoMeta: body.montoMeta },
    });
    await prisma.notif.create({
      data: { userId: req.userId!, text: `Creaste la meta de ahorro "${body.nombre}" con objetivo de ₲ ${body.montoMeta.toLocaleString('es-PY')}.` },
    });
    res.status(201).json(pocket);
  }),
);

const moveSchema = z.object({ amount: z.number().positive(), accountId: z.string() });

pocketsRouter.post(
  '/:id/deposit',
  asyncRoute(async (req, res) => {
    const body = moveSchema.parse(req.body);
    const userId = req.userId!;
    const id = req.params.id;

    const receipt = await prisma.$transaction(async (tx) => {
      const pocket = await tx.pocket.findFirst({ where: { id, userId } });
      const acc = await tx.account.findFirst({ where: { id: body.accountId, userId } });
      if (!pocket || !acc) throw new ApiError(404, 'Datos de la meta u origen inválidos');
      if (body.amount > acc.saldo) throw new ApiError(400, `Saldo insuficiente en ${acc.tipo}`);

      await tx.account.update({ where: { id: acc.id }, data: { saldo: { decrement: body.amount } } });
      const updatedPocket = await tx.pocket.update({ where: { id: pocket.id }, data: { montoActual: { increment: body.amount } } });
      await tx.movement.create({
        data: { accountId: acc.id, d: `Envío a caja de ahorro: ${pocket.nombre}`, c: 'Ahorro', m: -body.amount, cur: acc.cur, ic: '💼' },
      });
      const nro = await nextOpNumber(tx, userId);
      await notify(tx, userId, `Sumaste ₲ ${body.amount.toLocaleString('es-PY')} a tu meta "${pocket.nombre}".`);

      return {
        nro,
        tipo: 'Ahorro programado',
        ts: Date.now(),
        monto: body.amount,
        cur: 'Gs',
        detalle: [
          ['Meta destino', pocket.nombre],
          ['Cuenta de origen', acc.tipo],
          ['Total ahorrado', '₲ ' + updatedPocket.montoActual.toLocaleString('es-PY')],
        ],
      };
    });

    res.json({ ok: true, receipt });
  }),
);

pocketsRouter.post(
  '/:id/withdraw',
  asyncRoute(async (req, res) => {
    const body = moveSchema.parse(req.body);
    const userId = req.userId!;
    const id = req.params.id;

    const receipt = await prisma.$transaction(async (tx) => {
      const pocket = await tx.pocket.findFirst({ where: { id, userId } });
      const acc = await tx.account.findFirst({ where: { id: body.accountId, userId } });
      if (!pocket || !acc) throw new ApiError(404, 'Datos de la meta o destino inválidos');
      if (body.amount > pocket.montoActual) throw new ApiError(400, 'Monto supera el saldo actual de la cajita');

      const updatedPocket = await tx.pocket.update({ where: { id: pocket.id }, data: { montoActual: { decrement: body.amount } } });
      await tx.account.update({ where: { id: acc.id }, data: { saldo: { increment: body.amount } } });
      await tx.movement.create({
        data: { accountId: acc.id, d: `Retiro de ahorro: ${pocket.nombre}`, c: 'Ahorro', m: body.amount, cur: acc.cur, ic: '💼' },
      });
      const nro = await nextOpNumber(tx, userId);
      await notify(tx, userId, `Retiraste ₲ ${body.amount.toLocaleString('es-PY')} de tu meta "${pocket.nombre}".`);

      return {
        nro,
        tipo: 'Retiro de ahorro',
        ts: Date.now(),
        monto: body.amount,
        cur: 'Gs',
        detalle: [
          ['Meta origen', pocket.nombre],
          ['Cuenta destino', acc.tipo],
          ['Restante en meta', '₲ ' + updatedPocket.montoActual.toLocaleString('es-PY')],
        ],
      };
    });

    res.json({ ok: true, receipt });
  }),
);

pocketsRouter.delete(
  '/:id',
  asyncRoute(async (req, res) => {
    const { accountId } = z.object({ accountId: z.string() }).parse(req.body ?? {});
    const userId = req.userId!;
    const id = req.params.id;

    await prisma.$transaction(async (tx) => {
      const pocket = await tx.pocket.findFirst({ where: { id, userId } });
      if (!pocket) throw new ApiError(404, 'Meta no encontrada');

      if (pocket.montoActual > 0) {
        const acc = await tx.account.findFirst({ where: { id: accountId, userId } });
        if (!acc) throw new ApiError(404, 'Cuenta destino inválida');
        await tx.account.update({ where: { id: acc.id }, data: { saldo: { increment: pocket.montoActual } } });
        await tx.movement.create({
          data: {
            accountId: acc.id,
            d: `Reintegro por eliminación de meta: ${pocket.nombre}`,
            c: 'Ahorro',
            m: pocket.montoActual,
            cur: acc.cur,
            ic: '💼',
          },
        });
      }
      await tx.pocket.delete({ where: { id: pocket.id } });
      await notify(tx, userId, `Eliminaste la meta "${pocket.nombre}".`);
    });

    res.status(204).end();
  }),
);
