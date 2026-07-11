import { Router } from 'express';
import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { prisma } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncRoute, ApiError } from '../middleware/errorHandler.js';
import { nextOpNumber, notify } from '../lib/audit.js';
import { FONDOS_MUTUOS, INSTRUMENTOS_BOLSA, POLIZAS_SEGURO, precioSimulado } from '../lib/catalogs.js';

export const productosRouter = Router();
productosRouter.use(requireAuth);

async function primaryGsAccount(userId: string, tx: Prisma.TransactionClient) {
  const acc = await tx.account.findFirst({ where: { userId, cur: 'Gs' }, orderBy: { tipo: 'asc' } });
  if (!acc) throw new ApiError(404, 'Cuenta en guaraníes no encontrada');
  return acc;
}

// ---------- Fondos mutuos ----------

productosRouter.get(
  '/fondos',
  asyncRoute(async (req, res) => {
    const holdings = await prisma.fondoHolding.findMany({ where: { userId: req.userId! }, orderBy: { fechaInversion: 'desc' } });
    res.json({ catalogo: FONDOS_MUTUOS, holdings });
  }),
);

const invertirFondoSchema = z.object({ fondoId: z.string(), monto: z.number().min(100000, 'El monto mínimo es ₲ 100.000') });

productosRouter.post(
  '/fondos/invertir',
  asyncRoute(async (req, res) => {
    const body = invertirFondoSchema.parse(req.body);
    const fondo = FONDOS_MUTUOS.find((f) => f.id === body.fondoId);
    if (!fondo) throw new ApiError(404, 'Fondo no encontrado');
    const userId = req.userId!;

    const holding = await prisma.$transaction(async (tx) => {
      const acc = await primaryGsAccount(userId, tx);
      if (body.monto > acc.saldo) throw new ApiError(400, `Saldo insuficiente en ${acc.tipo}`);

      await tx.account.update({ where: { id: acc.id }, data: { saldo: { decrement: body.monto } } });
      await tx.movement.create({
        data: { accountId: acc.id, d: `Inversión — ${fondo.nombre}`, c: 'Fondos Mutuos', m: -body.monto, cur: 'Gs', ic: '📊' },
      });
      const created = await tx.fondoHolding.create({
        data: { userId, fondoId: fondo.id, fondoNombre: fondo.nombre, tnaEsperada: fondo.tnaEsperada, montoInvertido: body.monto },
      });
      await nextOpNumber(tx, userId);
      await notify(tx, userId, `Invertiste ₲ ${body.monto.toLocaleString('es-PY')} en ${fondo.nombre}.`);
      return created;
    });

    res.status(201).json(holding);
  }),
);

productosRouter.post(
  '/fondos/:id/rescatar',
  asyncRoute(async (req, res) => {
    const userId = req.userId!;
    const result = await prisma.$transaction(async (tx) => {
      const holding = await tx.fondoHolding.findFirst({ where: { id: req.params.id, userId, estado: 'Activo' } });
      if (!holding) throw new ApiError(404, 'Posición no disponible');

      const dias = Math.max(1, Math.floor((Date.now() - holding.fechaInversion.getTime()) / 86400000));
      const rendimiento = Math.round((holding.montoInvertido * (holding.tnaEsperada / 100) * dias) / 365);
      const total = holding.montoInvertido + rendimiento;

      const acc = await primaryGsAccount(userId, tx);
      await tx.account.update({ where: { id: acc.id }, data: { saldo: { increment: total } } });
      await tx.movement.create({
        data: { accountId: acc.id, d: `Rescate — ${holding.fondoNombre}`, c: 'Fondos Mutuos', m: total, cur: 'Gs', ic: '📊' },
      });
      await tx.fondoHolding.update({ where: { id: holding.id }, data: { estado: 'Rescatado' } });
      await notify(tx, userId, `Rescataste ₲ ${total.toLocaleString('es-PY')} de ${holding.fondoNombre}.`);
      return { total, rendimiento };
    });
    res.json({ ok: true, ...result });
  }),
);

// ---------- Casa de bolsa ----------

productosRouter.get(
  '/bolsa',
  asyncRoute(async (req, res) => {
    const posiciones = await prisma.posicion.findMany({ where: { userId: req.userId! }, orderBy: { fechaCompra: 'desc' } });
    const catalogo = INSTRUMENTOS_BOLSA.map((i) => ({ ...i, precioActual: precioSimulado(i.id, i.basePrecio) }));
    res.json({ catalogo, posiciones });
  }),
);

const comprarSchema = z.object({ instrumentoId: z.string(), cantidad: z.number().positive() });

productosRouter.post(
  '/bolsa/comprar',
  asyncRoute(async (req, res) => {
    const body = comprarSchema.parse(req.body);
    const instrumento = INSTRUMENTOS_BOLSA.find((i) => i.id === body.instrumentoId);
    if (!instrumento) throw new ApiError(404, 'Instrumento no encontrado');
    const precio = precioSimulado(instrumento.id, instrumento.basePrecio);
    const costoTotal = precio * body.cantidad;
    const userId = req.userId!;

    const posicion = await prisma.$transaction(async (tx) => {
      const acc = await primaryGsAccount(userId, tx);
      if (costoTotal > acc.saldo) throw new ApiError(400, `Saldo insuficiente en ${acc.tipo}`);

      await tx.account.update({ where: { id: acc.id }, data: { saldo: { decrement: costoTotal } } });
      await tx.movement.create({
        data: { accountId: acc.id, d: `Compra — ${instrumento.nombre}`, c: 'Casa de Bolsa', m: -costoTotal, cur: 'Gs', ic: '📈' },
      });
      const created = await tx.posicion.create({
        data: { userId, instrumentoId: instrumento.id, instrumentoNombre: instrumento.nombre, cantidad: body.cantidad, precioCompra: precio },
      });
      await nextOpNumber(tx, userId);
      await notify(tx, userId, `Compraste ${body.cantidad} de ${instrumento.nombre}.`);
      return created;
    });

    res.status(201).json(posicion);
  }),
);

productosRouter.post(
  '/bolsa/:id/vender',
  asyncRoute(async (req, res) => {
    const userId = req.userId!;
    const result = await prisma.$transaction(async (tx) => {
      const posicion = await tx.posicion.findFirst({ where: { id: req.params.id, userId, estado: 'Activa' } });
      if (!posicion) throw new ApiError(404, 'Posición no disponible');

      const instrumento = INSTRUMENTOS_BOLSA.find((i) => i.id === posicion.instrumentoId);
      const precioActual = precioSimulado(posicion.instrumentoId, instrumento?.basePrecio ?? posicion.precioCompra);
      const total = precioActual * posicion.cantidad;

      const acc = await primaryGsAccount(userId, tx);
      await tx.account.update({ where: { id: acc.id }, data: { saldo: { increment: total } } });
      await tx.movement.create({
        data: { accountId: acc.id, d: `Venta — ${posicion.instrumentoNombre}`, c: 'Casa de Bolsa', m: total, cur: 'Gs', ic: '📈' },
      });
      await tx.posicion.update({ where: { id: posicion.id }, data: { estado: 'Vendida' } });
      await notify(tx, userId, `Vendiste tu posición en ${posicion.instrumentoNombre} por ₲ ${total.toLocaleString('es-PY')}.`);
      return { total, precioActual };
    });
    res.json({ ok: true, ...result });
  }),
);

// ---------- Seguros ----------

productosRouter.get(
  '/seguros',
  asyncRoute(async (req, res) => {
    const polizas = await prisma.polizaContratada.findMany({ where: { userId: req.userId! }, orderBy: { fechaContratacion: 'desc' } });
    res.json({ catalogo: POLIZAS_SEGURO, polizas });
  }),
);

const contratarSchema = z.object({ polizaId: z.string() });

productosRouter.post(
  '/seguros/contratar',
  asyncRoute(async (req, res) => {
    const body = contratarSchema.parse(req.body);
    const poliza = POLIZAS_SEGURO.find((p) => p.id === body.polizaId);
    if (!poliza) throw new ApiError(404, 'Póliza no encontrada');
    const userId = req.userId!;

    const yaActiva = await prisma.polizaContratada.findFirst({ where: { userId, polizaId: poliza.id, estado: 'Activa' } });
    if (yaActiva) throw new ApiError(409, 'Ya tenés esta póliza activa');

    const contratada = await prisma.$transaction(async (tx) => {
      const acc = await primaryGsAccount(userId, tx);
      if (poliza.primaMensual > acc.saldo) throw new ApiError(400, `Saldo insuficiente en ${acc.tipo}`);

      await tx.account.update({ where: { id: acc.id }, data: { saldo: { decrement: poliza.primaMensual } } });
      await tx.movement.create({
        data: { accountId: acc.id, d: `Prima — ${poliza.nombre}`, c: 'Seguros', m: -poliza.primaMensual, cur: 'Gs', ic: '🛡️' },
      });
      const created = await tx.polizaContratada.create({
        data: { userId, polizaId: poliza.id, polizaNombre: poliza.nombre, primaMensual: poliza.primaMensual },
      });
      await nextOpNumber(tx, userId);
      await notify(tx, userId, `Contrataste ${poliza.nombre}. Se debitó tu primera cuota.`);
      return created;
    });

    res.status(201).json(contratada);
  }),
);

productosRouter.post(
  '/seguros/:id/cancelar',
  asyncRoute(async (req, res) => {
    const poliza = await prisma.polizaContratada.findFirst({ where: { id: req.params.id, userId: req.userId!, estado: 'Activa' } });
    if (!poliza) throw new ApiError(404, 'Póliza no disponible');
    await prisma.polizaContratada.update({ where: { id: poliza.id }, data: { estado: 'Cancelada' } });
    res.status(204).end();
  }),
);

// ---------- Ahorro programado ----------

productosRouter.get(
  '/ahorro-programado',
  asyncRoute(async (req, res) => {
    const reglas = await prisma.reglaAhorro.findMany({ where: { userId: req.userId! }, orderBy: { creada: 'desc' } });
    res.json(reglas);
  }),
);

const reglaSchema = z.object({
  pocketId: z.string(),
  accountId: z.string(),
  monto: z.number().positive(),
  frecuencia: z.enum(['Semanal', 'Mensual']),
});

productosRouter.post(
  '/ahorro-programado',
  asyncRoute(async (req, res) => {
    const body = reglaSchema.parse(req.body);
    const userId = req.userId!;
    const pocket = await prisma.pocket.findFirst({ where: { id: body.pocketId, userId } });
    const acc = await prisma.account.findFirst({ where: { id: body.accountId, userId } });
    if (!pocket || !acc) throw new ApiError(404, 'Meta o cuenta inválida');

    const created = await prisma.reglaAhorro.create({
      data: { userId, pocketId: body.pocketId, accountId: body.accountId, monto: body.monto, frecuencia: body.frecuencia },
    });
    await prisma.notif.create({
      data: { userId, text: `Programaste un ahorro ${body.frecuencia.toLowerCase()} de ₲ ${body.monto.toLocaleString('es-PY')} hacia "${pocket.nombre}".` },
    });
    res.status(201).json(created);
  }),
);

productosRouter.delete(
  '/ahorro-programado/:id',
  asyncRoute(async (req, res) => {
    const regla = await prisma.reglaAhorro.findFirst({ where: { id: req.params.id, userId: req.userId! } });
    if (!regla) throw new ApiError(404, 'Regla no encontrada');
    await prisma.reglaAhorro.update({ where: { id: regla.id }, data: { activa: false } });
    res.status(204).end();
  }),
);

/** Ejecuta manualmente el próximo depósito de la regla — no hay todavía un worker en segundo plano que la dispare sola según la frecuencia elegida. */
productosRouter.post(
  '/ahorro-programado/:id/ejecutar',
  asyncRoute(async (req, res) => {
    const userId = req.userId!;
    const result = await prisma.$transaction(async (tx) => {
      const regla = await tx.reglaAhorro.findFirst({ where: { id: req.params.id, userId, activa: true } });
      if (!regla) throw new ApiError(404, 'Regla no disponible');

      const acc = await tx.account.findFirst({ where: { id: regla.accountId, userId } });
      const pocket = await tx.pocket.findFirst({ where: { id: regla.pocketId, userId } });
      if (!acc || !pocket) throw new ApiError(404, 'Cuenta o meta inválida');
      if (regla.monto > acc.saldo) throw new ApiError(400, `Saldo insuficiente en ${acc.tipo}`);

      await tx.account.update({ where: { id: acc.id }, data: { saldo: { decrement: regla.monto } } });
      await tx.pocket.update({ where: { id: pocket.id }, data: { montoActual: { increment: regla.monto } } });
      await tx.movement.create({
        data: { accountId: acc.id, d: `Ahorro programado — ${pocket.nombre}`, c: 'Ahorro', m: -regla.monto, cur: acc.cur, ic: '💼' },
      });
      await tx.reglaAhorro.update({ where: { id: regla.id }, data: { ultimaEjecucion: new Date() } });
      await notify(tx, userId, `Se ejecutó tu ahorro programado: ₲ ${regla.monto.toLocaleString('es-PY')} hacia "${pocket.nombre}".`);
      return { montoDepositado: regla.monto };
    });
    res.json({ ok: true, ...result });
  }),
);
