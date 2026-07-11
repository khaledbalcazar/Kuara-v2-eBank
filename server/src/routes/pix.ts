import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncRoute, ApiError } from '../middleware/errorHandler.js';
import { nextOpNumber, notify } from '../lib/audit.js';

export const pixRouter = Router();
pixRouter.use(requireAuth);

// PIX reutiliza el mismo campo "alias" de cuenta como "clave PIX" — es el
// mismo concepto (identificador legible para recibir pagos) que ya expone /api/sip.

const paySchema = z.object({
  fromAccountId: z.string(),
  clave: z.string().trim().toLowerCase(),
  monto: z.number().positive(),
  concepto: z.string().trim().optional().default(''),
});

pixRouter.post(
  '/pagar',
  asyncRoute(async (req, res) => {
    const body = paySchema.parse(req.body);
    const userId = req.userId!;

    const receipt = await prisma.$transaction(async (tx) => {
      const toAcc = await tx.account.findUnique({ where: { alias: body.clave } });
      if (!toAcc) throw new ApiError(404, 'No existe ninguna cuenta Kuara con esa clave PIX');
      if (toAcc.userId === userId) throw new ApiError(400, 'No podés pagarte a vos mismo');

      const fromAcc = await tx.account.findFirst({ where: { id: body.fromAccountId, userId } });
      if (!fromAcc) throw new ApiError(404, 'Cuenta de origen no encontrada');
      if (body.monto > fromAcc.saldo) throw new ApiError(400, `Saldo insuficiente en ${fromAcc.tipo}`);

      await tx.account.update({ where: { id: fromAcc.id }, data: { saldo: { decrement: body.monto } } });
      await tx.account.update({ where: { id: toAcc.id }, data: { saldo: { increment: body.monto } } });
      await tx.movement.create({
        data: { accountId: fromAcc.id, d: `PIX a ${body.clave}`, c: 'PIX', m: -body.monto, cur: fromAcc.cur, ic: '📲' },
      });
      await tx.movement.create({
        data: { accountId: toAcc.id, d: `PIX recibido — ${body.concepto || 'Varios'}`, c: 'PIX', m: body.monto, cur: toAcc.cur, ic: '📲' },
      });

      const nro = await nextOpNumber(tx, userId);
      await notify(tx, toAcc.userId, `Recibiste un PIX de ${body.monto.toLocaleString('es-PY')} ${toAcc.cur}.`);
      await notify(tx, userId, `Enviaste un PIX a ${body.clave}.`);

      return {
        nro,
        tipo: 'Pago PIX',
        ts: Date.now(),
        monto: body.monto,
        cur: fromAcc.cur,
        detalle: [
          ['Clave PIX destino', body.clave],
          ['Concepto', body.concepto || 'Varios'],
          ['Cuenta de débito', fromAcc.tipo + ' · ' + fromAcc.numero],
          ['Red', 'PIX · acreditación instantánea'],
        ],
      };
    });

    res.json({ ok: true, receipt });
  }),
);
