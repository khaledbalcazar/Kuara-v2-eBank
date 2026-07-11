import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncRoute, ApiError } from '../middleware/errorHandler.js';
import { assertSecurityToken } from '../lib/securityToken.js';
import { audit, awardPoints, nextOpNumber, notify } from '../lib/audit.js';
import { sipapRef } from '../lib/finance.js';

export const paymentsRouter = Router();
paymentsRouter.use(requireAuth);

const serviceSchema = z.object({
  icon: z.string(),
  nombre: z.string(),
  ref: z.string(),
  amount: z.number().positive('Ingresá un monto mayor a cero'),
  fromId: z.string().optional(),
  token: z.string().optional(),
});

paymentsRouter.post(
  '/service',
  asyncRoute(async (req, res) => {
    const body = serviceSchema.parse(req.body);
    const userId = req.userId!;

    const receipt = await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUniqueOrThrow({ where: { id: userId } });
      assertSecurityToken(user.autoToken, body.token);

      const acc = body.fromId
        ? await tx.account.findFirst({ where: { id: body.fromId, userId } })
        : await tx.account.findFirst({ where: { userId, cur: 'Gs' }, orderBy: { tipo: 'asc' } });
      if (!acc) throw new ApiError(404, 'Cuenta de origen no encontrada');
      if (body.amount > acc.saldo) throw new ApiError(400, `Saldo insuficiente en ${acc.tipo}`);

      await tx.account.update({ where: { id: acc.id }, data: { saldo: { decrement: body.amount } } });
      await tx.movement.create({
        data: { accountId: acc.id, d: body.nombre + ' — Factura', c: 'Servicios', m: -body.amount, cur: 'Gs', ic: body.icon },
      });
      const nro = await nextOpNumber(tx, userId);
      await awardPoints(tx, userId, body.amount);
      await notify(tx, userId, `Pagaste tu factura de ${body.nombre}.`);
      await audit(tx, userId, 'pay_service', `${body.nombre} (${body.ref}): ${body.amount} Gs`, req.ip);

      return {
        nro,
        tipo: 'Pago de servicio',
        ts: Date.now(),
        monto: body.amount,
        cur: 'Gs',
        detalle: [
          ['Servicio', body.nombre],
          ['Nro. de cliente', body.ref],
          ['Cuenta de débito', acc.tipo + ' · ' + acc.numero],
          ['Autorización', 'Token Seguro Digital'],
          ['Referencia', sipapRef()],
        ],
      };
    });

    res.json({ ok: true, receipt });
  }),
);

paymentsRouter.post(
  '/vencimiento/:id',
  asyncRoute(async (req, res) => {
    const { token } = z.object({ token: z.string().optional() }).parse(req.body ?? {});
    const userId = req.userId!;
    const id = req.params.id;

    const receipt = await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUniqueOrThrow({ where: { id: userId } });
      assertSecurityToken(user.autoToken, token);

      const v = await tx.vencimiento.findFirst({ where: { id, userId } });
      if (!v) throw new ApiError(404, 'Factura no encontrada');
      const acc = await tx.account.findFirst({ where: { userId, cur: 'Gs' }, orderBy: { tipo: 'asc' } });
      if (!acc) throw new ApiError(404, 'Cuenta en guaraníes no encontrada');
      if (v.monto > acc.saldo) throw new ApiError(400, `Saldo insuficiente en ${acc.tipo}`);

      await tx.account.update({ where: { id: acc.id }, data: { saldo: { decrement: v.monto } } });
      await tx.movement.create({ data: { accountId: acc.id, d: v.nombre, c: 'Servicios', m: -v.monto, cur: 'Gs', ic: v.ic } });
      await tx.vencimiento.delete({ where: { id: v.id } });
      const nro = await nextOpNumber(tx, userId);
      await notify(tx, userId, `Pagaste ${v.nombre}.`);
      await audit(tx, userId, 'pay_vencimiento', `${v.nombre}: ${v.monto} Gs`, req.ip);

      return {
        nro,
        tipo: 'Pago de servicio',
        ts: Date.now(),
        monto: v.monto,
        cur: 'Gs',
        detalle: [
          ['Servicio', v.nombre],
          ['Cuenta de débito', acc.tipo + ' · ' + acc.numero],
          ['Autorización', 'Token Seguro Digital'],
          ['Referencia', sipapRef()],
        ],
      };
    });

    res.json({ ok: true, receipt });
  }),
);

const qrSchema = z.object({
  merchant: z.string().min(1),
  amount: z.number().positive('Ingresá un monto mayor a cero'),
  fromId: z.string().optional(),
  token: z.string().optional(),
});

paymentsRouter.post(
  '/qr',
  asyncRoute(async (req, res) => {
    const body = qrSchema.parse(req.body);
    const userId = req.userId!;

    const receipt = await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUniqueOrThrow({ where: { id: userId } });
      assertSecurityToken(user.autoToken, body.token);

      const acc = body.fromId
        ? await tx.account.findFirst({ where: { id: body.fromId, userId } })
        : await tx.account.findFirst({ where: { userId, cur: 'Gs' }, orderBy: { tipo: 'asc' } });
      if (!acc) throw new ApiError(404, 'Cuenta de origen no encontrada');
      if (body.amount > acc.saldo) throw new ApiError(400, `Saldo insuficiente en ${acc.tipo}`);

      await tx.account.update({ where: { id: acc.id }, data: { saldo: { decrement: body.amount } } });
      await tx.movement.create({ data: { accountId: acc.id, d: body.merchant, c: 'Pago QR', m: -body.amount, cur: 'Gs', ic: '▦' } });
      const nro = await nextOpNumber(tx, userId);
      await awardPoints(tx, userId, body.amount);
      await notify(tx, userId, `Pagaste con QR en ${body.merchant}.`);
      await audit(tx, userId, 'pay_qr', `${body.merchant}: ${body.amount} Gs`, req.ip);

      return {
        nro,
        tipo: 'Pago con QR',
        ts: Date.now(),
        monto: body.amount,
        cur: 'Gs',
        detalle: [
          ['Comercio', body.merchant],
          ['Cuenta de débito', acc.tipo + ' · ' + acc.numero],
          ['Medio', 'QR Kuara · SIPAP'],
          ['Autorización', 'Token Seguro Digital'],
          ['Referencia', sipapRef()],
        ],
      };
    });

    res.json({ ok: true, receipt });
  }),
);

const payCardSchema = z.object({
  cardId: z.string(),
  amount: z.number().positive('Ingresá un monto mayor a cero'),
  fromId: z.string(),
  token: z.string().optional(),
});

paymentsRouter.post(
  '/card',
  asyncRoute(async (req, res) => {
    const body = payCardSchema.parse(req.body);
    const userId = req.userId!;

    const receipt = await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUniqueOrThrow({ where: { id: userId } });
      assertSecurityToken(user.autoToken, body.token);

      const card = await tx.card.findFirst({ where: { id: body.cardId, userId } });
      const acc = await tx.account.findFirst({ where: { id: body.fromId, userId } });
      if (!card || !acc) throw new ApiError(404, 'Datos inválidos');
      if (body.amount > acc.saldo) throw new ApiError(400, `Saldo insuficiente en ${acc.tipo}`);
      if (body.amount > card.saldo) throw new ApiError(400, 'El monto supera el saldo de la tarjeta');

      await tx.account.update({ where: { id: acc.id }, data: { saldo: { decrement: body.amount } } });
      const updatedCard = await tx.card.update({ where: { id: card.id }, data: { saldo: { decrement: body.amount } } });
      await tx.movement.create({
        data: { accountId: acc.id, d: 'Pago tarjeta ' + card.nombre, c: 'Tarjetas', m: -body.amount, cur: 'Gs', ic: '▭' },
      });
      const nro = await nextOpNumber(tx, userId);
      await notify(tx, userId, `Pagaste ₲ ${body.amount.toLocaleString('es-PY')} de tu ${card.nombre}.`);
      await audit(tx, userId, 'pay_card', `${card.nombre}: ${body.amount} Gs`, req.ip);

      return {
        nro,
        tipo: 'Pago de tarjeta',
        ts: Date.now(),
        monto: body.amount,
        cur: 'Gs',
        detalle: [
          ['Tarjeta', card.nombre + ' •••• ' + card.last4],
          ['Cuenta de débito', acc.tipo + ' · ' + acc.numero],
          ['Autorización', 'Token Seguro Digital'],
          ['Saldo restante', '₲ ' + updatedCard.saldo.toLocaleString('es-PY')],
        ],
      };
    });

    res.json({ ok: true, receipt });
  }),
);
