import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncRoute, ApiError } from '../middleware/errorHandler.js';
import { assertSecurityToken } from '../lib/securityToken.js';
import { audit, nextOpNumber, notify } from '../lib/audit.js';
import { sipapRef } from '../lib/finance.js';

export const transfersRouter = Router();
transfersRouter.use(requireAuth);

const transferSchema = z.object({
  fromId: z.string(),
  to: z.string().trim().min(3, 'Ingresá un CBU o alias válido'),
  amount: z.number().positive('Ingresá un monto mayor a cero'),
  concept: z.string().trim().optional().default(''),
  token: z.string().optional(),
});

transfersRouter.post(
  '/',
  asyncRoute(async (req, res) => {
    const body = transferSchema.parse(req.body);
    const userId = req.userId!;

    const receipt = await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUniqueOrThrow({ where: { id: userId } });
      assertSecurityToken(user.autoToken, body.token);

      const acc = await tx.account.findFirst({ where: { id: body.fromId, userId } });
      if (!acc) throw new ApiError(404, 'Elegí una cuenta de origen');
      if (body.amount > acc.saldo) throw new ApiError(400, `Saldo insuficiente en ${acc.tipo}`);

      await tx.account.update({ where: { id: acc.id }, data: { saldo: { decrement: body.amount } } });
      await tx.movement.create({
        data: {
          accountId: acc.id,
          d: 'Transferencia a ' + body.to,
          c: 'Transferencia',
          m: -body.amount,
          cur: acc.cur,
          ic: '⇄',
        },
      });

      const nro = await nextOpNumber(tx, userId);
      const ref = sipapRef();
      await notify(tx, userId, `Transferencia enviada a ${body.to} por ${body.amount.toLocaleString('es-PY')} ${acc.cur}.`);
      await audit(tx, userId, 'transfer', `${acc.numero} -> ${body.to}: ${body.amount} ${acc.cur}`, req.ip);

      return {
        nro,
        tipo: 'Transferencia enviada',
        ts: Date.now(),
        monto: body.amount,
        cur: acc.cur,
        detalle: [
          ['Desde', acc.tipo + ' · ' + acc.numero],
          ['Para', body.to],
          ['Concepto', body.concept || 'Varios'],
          ['Red', 'SIPAP · acreditación inmediata PY'],
          ['Autorización', 'Token Seguro Digital'],
          ['Referencia', ref],
        ],
      };
    });

    res.json({ ok: true, receipt });
  }),
);
