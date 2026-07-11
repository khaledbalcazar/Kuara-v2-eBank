import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncRoute, ApiError } from '../middleware/errorHandler.js';
import { assertSecurityToken } from '../lib/securityToken.js';
import { audit, nextOpNumber, notify } from '../lib/audit.js';
import { cuotaFrancesa } from '../lib/finance.js';

export const loansRouter = Router();
loansRouter.use(requireAuth);

loansRouter.post(
  '/:id/pay',
  asyncRoute(async (req, res) => {
    const userId = req.userId!;
    const id = req.params.id;

    const receipt = await prisma.$transaction(async (tx) => {
      const loan = await tx.loan.findFirst({ where: { id, userId } });
      if (!loan) throw new ApiError(404, 'Préstamo no encontrado');
      const acc = await tx.account.findFirst({ where: { userId, cur: 'Gs' }, orderBy: { tipo: 'asc' } });
      if (!acc) throw new ApiError(404, 'Cuenta en guaraníes no encontrada');
      if (loan.cuota > acc.saldo) throw new ApiError(400, `Saldo insuficiente en ${acc.tipo}`);

      const pagadas = loan.cuotasPagadas + 1;
      const cancelado = pagadas >= loan.cuotasTotal;

      await tx.account.update({ where: { id: acc.id }, data: { saldo: { decrement: loan.cuota } } });
      if (cancelado) {
        await tx.loan.delete({ where: { id: loan.id } });
      } else {
        await tx.loan.update({ where: { id: loan.id }, data: { cuotasPagadas: pagadas } });
      }
      await tx.movement.create({
        data: {
          accountId: acc.id,
          d: `Cuota ${pagadas}/${loan.cuotasTotal} — ${loan.nombre}`,
          c: 'Préstamos',
          m: -loan.cuota,
          cur: 'Gs',
          ic: '⊕',
        },
      });
      const nro = await nextOpNumber(tx, userId);
      await notify(tx, userId, cancelado ? `¡Cancelaste tu ${loan.nombre}! 🎉` : `Pagaste la cuota ${pagadas} de tu préstamo.`);
      await audit(tx, userId, 'pay_loan_installment', `${loan.id} cuota ${pagadas}/${loan.cuotasTotal}`, req.ip);

      return {
        nro,
        tipo: 'Pago de cuota',
        ts: Date.now(),
        monto: loan.cuota,
        cur: 'Gs',
        detalle: [
          ['Préstamo', loan.nombre],
          ['Cuota', pagadas + ' de ' + loan.cuotasTotal],
          ['Cuenta de débito', acc.tipo + ' · ' + acc.numero],
          ...(cancelado ? ([['Estado', '¡Préstamo cancelado! 🎉']] as [string, string][]) : []),
        ],
      };
    });

    res.json({ ok: true, receipt });
  }),
);

const requestSchema = z.object({
  monto: z.number().min(1000000, 'Monto mínimo ₲ 1.000.000'),
  meses: z.number().int().positive(),
  token: z.string().optional(),
});

loansRouter.post(
  '/request',
  asyncRoute(async (req, res) => {
    const body = requestSchema.parse(req.body);
    const userId = req.userId!;

    const receipt = await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUniqueOrThrow({ where: { id: userId } });
      assertSecurityToken(user.autoToken, body.token);

      const pre = await tx.preAprobado.findUnique({ where: { userId } });
      if (!pre) throw new ApiError(400, 'No tenés ofertas disponibles');
      if (body.monto > pre.monto) throw new ApiError(400, 'Monto fuera del rango pre-aprobado');
      if (body.meses > pre.maxCuotas) throw new ApiError(400, 'Plazo fuera del rango pre-aprobado');

      const cuota = cuotaFrancesa(body.monto, pre.tna, body.meses);
      await tx.loan.create({
        data: { userId, nombre: 'Préstamo personal', monto: body.monto, cuota, cuotasTotal: body.meses, tna: pre.tna },
      });
      await tx.preAprobado.delete({ where: { userId } });

      const acc = await tx.account.findFirst({ where: { userId, cur: 'Gs' }, orderBy: { tipo: 'asc' } });
      if (!acc) throw new ApiError(404, 'Cuenta en guaraníes no encontrada');
      await tx.account.update({ where: { id: acc.id }, data: { saldo: { increment: body.monto } } });
      await tx.movement.create({
        data: { accountId: acc.id, d: 'Desembolso préstamo personal', c: 'Préstamos', m: body.monto, cur: 'Gs', ic: '⊕' },
      });
      const nro = await nextOpNumber(tx, userId);
      await notify(tx, userId, `Se acreditó tu préstamo de ₲ ${body.monto.toLocaleString('es-PY')}.`);
      await audit(tx, userId, 'request_loan', `${body.monto} Gs en ${body.meses} cuotas`, req.ip);

      return {
        nro,
        tipo: 'Préstamo desembolsado',
        ts: Date.now(),
        monto: body.monto,
        cur: 'Gs',
        detalle: [
          ['Plazo', body.meses + ' cuotas de ₲ ' + cuota.toLocaleString('es-PY')],
          ['TNA', pre.tna + '% · CFT estimado'],
          ['Acreditado en', acc.tipo + ' · ' + acc.numero],
          ['Autorización', 'Token Seguro Digital'],
        ],
      };
    });

    res.json({ ok: true, receipt });
  }),
);
