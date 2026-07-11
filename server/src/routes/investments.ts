import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncRoute, ApiError } from '../middleware/errorHandler.js';
import { assertSecurityToken } from '../lib/securityToken.js';
import { audit, nextOpNumber, notify } from '../lib/audit.js';
import { interesPlazoFijo } from '../lib/finance.js';

export const investmentsRouter = Router();
investmentsRouter.use(requireAuth);

const DAY = 24 * 60 * 60 * 1000;

const createSchema = z.object({
  monto: z.number().min(500000, 'El monto mínimo es ₲ 500.000'),
  dias: z.number().int().positive(),
  tna: z.number().positive(),
  token: z.string().optional(),
});

investmentsRouter.post(
  '/',
  asyncRoute(async (req, res) => {
    const body = createSchema.parse(req.body);
    const userId = req.userId!;

    const receipt = await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUniqueOrThrow({ where: { id: userId } });
      assertSecurityToken(user.autoToken, body.token);

      const acc = await tx.account.findFirst({ where: { userId, cur: 'Gs' }, orderBy: { tipo: 'asc' } });
      if (!acc) throw new ApiError(404, 'Cuenta en guaraníes no encontrada');
      if (body.monto > acc.saldo) throw new ApiError(400, `Saldo insuficiente en ${acc.tipo}`);

      const vence = new Date(Date.now() + body.dias * DAY);
      await tx.plazoFijo.create({
        data: { userId, monto: body.monto, dias: body.dias, tna: body.tna, vence, estado: 'Activo' },
      });
      await tx.account.update({ where: { id: acc.id }, data: { saldo: { decrement: body.monto } } });
      await tx.movement.create({
        data: { accountId: acc.id, d: `Constitución plazo fijo ${body.dias} días`, c: 'Inversiones', m: -body.monto, cur: 'Gs', ic: '📈' },
      });
      const nro = await nextOpNumber(tx, userId);
      const interes = interesPlazoFijo(body.monto, body.tna, body.dias);
      await notify(tx, userId, `Constituiste un plazo fijo de ₲ ${body.monto.toLocaleString('es-PY')}.`);
      await audit(tx, userId, 'create_plazo_fijo', `${body.monto} Gs, ${body.dias} días @ ${body.tna}%`, req.ip);

      return {
        nro,
        tipo: 'Plazo fijo constituido',
        ts: Date.now(),
        monto: body.monto,
        cur: 'Gs',
        detalle: [
          ['Plazo', body.dias + ' días · TNA ' + body.tna.toLocaleString('es-PY') + '%'],
          ['Interés estimado', '₲ ' + interes.toLocaleString('es-PY')],
          ['Al vencimiento cobrás', '₲ ' + (body.monto + interes).toLocaleString('es-PY')],
          ['Cuenta de débito', acc.tipo + ' · ' + acc.numero],
          ['Autorización', 'Token Seguro Digital'],
        ],
      };
    });

    res.json({ ok: true, receipt });
  }),
);

investmentsRouter.post(
  '/:id/rescatar',
  asyncRoute(async (req, res) => {
    const userId = req.userId!;
    const id = req.params.id;

    const receipt = await prisma.$transaction(async (tx) => {
      const pf = await tx.plazoFijo.findFirst({ where: { id, userId } });
      if (!pf || pf.estado !== 'Activo') throw new ApiError(404, 'Plazo fijo no disponible');

      const vencido = Date.now() >= pf.vence.getTime();
      const interes = vencido ? interesPlazoFijo(pf.monto, pf.tna, pf.dias) : 0;
      const total = pf.monto + interes;
      const acc = await tx.account.findFirst({ where: { userId, cur: 'Gs' }, orderBy: { tipo: 'asc' } });
      if (!acc) throw new ApiError(404, 'Cuenta en guaraníes no encontrada');

      await tx.plazoFijo.update({ where: { id: pf.id }, data: { estado: vencido ? 'Cobrado' : 'Rescatado' } });
      await tx.account.update({ where: { id: acc.id }, data: { saldo: { increment: total } } });
      await tx.movement.create({
        data: { accountId: acc.id, d: (vencido ? 'Cobro' : 'Rescate') + ' plazo fijo', c: 'Inversiones', m: total, cur: 'Gs', ic: '📈' },
      });
      const nro = await nextOpNumber(tx, userId);
      await notify(tx, userId, `Se acreditó ₲ ${total.toLocaleString('es-PY')} de tu plazo fijo.`);
      await audit(tx, userId, 'rescatar_plazo_fijo', `${pf.id}: ${total} Gs`, req.ip);

      return {
        nro,
        tipo: vencido ? 'Plazo fijo cobrado' : 'Rescate anticipado',
        ts: Date.now(),
        monto: total,
        cur: 'Gs',
        detalle: [
          ['Capital', '₲ ' + pf.monto.toLocaleString('es-PY')],
          ['Intereses', '₲ ' + interes.toLocaleString('es-PY') + (vencido ? '' : ' (rescate anticipado)')],
          ['Acreditado en', acc.tipo + ' · ' + acc.numero],
        ],
      };
    });

    res.json({ ok: true, receipt });
  }),
);
