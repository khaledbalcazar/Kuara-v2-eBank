import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { requireAuth, requireStaff } from '../middleware/auth.js';
import { asyncRoute, ApiError } from '../middleware/errorHandler.js';
import { cuotaFrancesa } from '../lib/finance.js';

export const adminRouter = Router();
adminRouter.use(requireAuth, requireStaff);

adminRouter.get(
  '/requests',
  asyncRoute(async (_req, res) => {
    const requests = await prisma.adminRequest.findMany({ orderBy: { fecha: 'desc' } });
    res.json(requests);
  }),
);

const actionSchema = z.object({ action: z.enum(['Aprobado', 'Rechazado']) });

adminRouter.post(
  '/requests/:id/resolve',
  asyncRoute(async (req, res) => {
    const { action } = actionSchema.parse(req.body);
    const id = req.params.id;

    await prisma.$transaction(async (tx) => {
      const request = await tx.adminRequest.findUnique({ where: { id } });
      if (!request || request.estado !== 'Pendiente') throw new ApiError(404, 'Solicitud no disponible');

      await tx.adminRequest.update({ where: { id }, data: { estado: action } });

      if (action === 'Rechazado') {
        await tx.notif.create({ data: { userId: request.userId, text: `Tu solicitud de ${request.tipo} fue rechazada por departamento de riesgos.` } });
        return;
      }

      if (request.tipo === 'Aumento Límite' && request.referenceId && request.monto) {
        const card = await tx.card.findUnique({ where: { id: request.referenceId } });
        if (card) await tx.card.update({ where: { id: card.id }, data: { limite: (card.limite ?? 0) + request.monto } });
        await tx.notif.create({
          data: { userId: request.userId, text: `¡Aprobado! Tu límite de tarjeta aumentó en ₲ ${request.monto.toLocaleString('es-PY')}.` },
        });
      } else if (request.tipo === 'Tarjeta Adicional') {
        const last4 = String(1000 + Math.floor(Math.random() * 9000));
        await tx.card.create({
          data: {
            userId: request.userId,
            red: 'Mastercard',
            nombre: 'Kuara Adicional',
            last4,
            tipo: 'Virtual',
            saldo: 0,
            venc: '08/30',
            bg: 'linear-gradient(135deg,#1E3A8A,#3B82F6)',
            exterior: true,
          },
        });
        await tx.notif.create({ data: { userId: request.userId, text: `¡Aprobado! Tu tarjeta adicional terminada en ${last4} fue emitida.` } });
      } else if (request.tipo === 'Chequera') {
        await tx.notif.create({ data: { userId: request.userId, text: '¡Aprobado! Tu chequera está lista para retirar en sucursal.' } });
      } else if (request.tipo === 'Desconocimiento' && request.monto) {
        const acc = await tx.account.findFirst({ where: { userId: request.userId, cur: 'Gs' }, orderBy: { tipo: 'asc' } });
        if (acc) {
          await tx.account.update({ where: { id: acc.id }, data: { saldo: { increment: request.monto } } });
          await tx.movement.create({
            data: { accountId: acc.id, d: 'Reintegro por reclamo de consumo resuelto', c: 'Cambio', m: request.monto, cur: 'Gs', ic: '🛡️' },
          });
        }
        await tx.notif.create({
          data: { userId: request.userId, text: `¡Reclamo resuelto! Se reintegró ₲ ${request.monto.toLocaleString('es-PY')}.` },
        });
      } else if (request.tipo === 'Préstamo Manual' && request.monto && request.cuotas) {
        const rate = 22;
        const cuota = cuotaFrancesa(request.monto, rate, request.cuotas);
        await tx.loan.create({
          data: { userId: request.userId, nombre: 'Préstamo Extra Especial', monto: request.monto, cuota, cuotasTotal: request.cuotas, tna: rate },
        });
        const acc = await tx.account.findFirst({ where: { userId: request.userId, cur: 'Gs' }, orderBy: { tipo: 'asc' } });
        if (acc) {
          await tx.account.update({ where: { id: acc.id }, data: { saldo: { increment: request.monto } } });
          await tx.movement.create({
            data: { accountId: acc.id, d: 'Desembolso Préstamo Aprobado Especial', c: 'Préstamos', m: request.monto, cur: 'Gs', ic: '⊕' },
          });
        }
        await tx.notif.create({
          data: { userId: request.userId, text: `¡Aprobado! Préstamo especial de ₲ ${request.monto.toLocaleString('es-PY')} desembolsado.` },
        });
      }
    });

    res.status(204).end();
  }),
);

adminRouter.get(
  '/tickets',
  asyncRoute(async (_req, res) => {
    const tickets = await prisma.ticketSoporte.findMany({ orderBy: { fecha: 'desc' } });
    res.json(tickets);
  }),
);

const resolveTicketSchema = z.object({ estado: z.enum(['Pendiente', 'En Proceso', 'Resuelto']), comentarioAdmin: z.string().optional() });

adminRouter.patch(
  '/tickets/:id',
  asyncRoute(async (req, res) => {
    const body = resolveTicketSchema.parse(req.body);
    const ticket = await prisma.ticketSoporte.update({ where: { id: req.params.id }, data: body });
    await prisma.notif.create({
      data: { userId: ticket.userId, text: `Tu trámite de ${ticket.tipo} pasó a estado "${body.estado}".` },
    });
    res.json(ticket);
  }),
);
