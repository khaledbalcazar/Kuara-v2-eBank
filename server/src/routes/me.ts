import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncRoute } from '../middleware/errorHandler.js';
import { getFullState } from '../lib/serialize.js';

export const meRouter = Router();
meRouter.use(requireAuth);

meRouter.get(
  '/',
  asyncRoute(async (req, res) => {
    res.json(await getFullState(req.userId!));
  }),
);

const profileSchema = z.object({
  nombre: z.string().trim().min(3).optional(),
  tel: z.string().trim().optional(),
  dir: z.string().trim().optional(),
  biometria: z.boolean().optional(),
  notifPush: z.boolean().optional(),
});

meRouter.patch(
  '/profile',
  asyncRoute(async (req, res) => {
    const patch = profileSchema.parse(req.body);
    await prisma.user.update({ where: { id: req.userId! }, data: patch });
    res.json(await getFullState(req.userId!));
  }),
);

const limitsSchema = z.object({
  dailyGs: z.number().positive(),
  monthlyGs: z.number().positive(),
  dailyUsd: z.number().positive(),
  monthlyUsd: z.number().positive(),
});

meRouter.patch(
  '/limits',
  asyncRoute(async (req, res) => {
    const limits = limitsSchema.parse(req.body);
    await prisma.user.update({ where: { id: req.userId! }, data: limits });
    res.json(await getFullState(req.userId!));
  }),
);

meRouter.patch(
  '/auto-token',
  asyncRoute(async (req, res) => {
    const user = await prisma.user.findUniqueOrThrow({ where: { id: req.userId! } });
    await prisma.user.update({ where: { id: req.userId! }, data: { autoToken: !user.autoToken } });
    res.json(await getFullState(req.userId!));
  }),
);

meRouter.post(
  '/notifs/mark-read',
  asyncRoute(async (req, res) => {
    await prisma.notif.updateMany({ where: { userId: req.userId! }, data: { read: true } });
    res.json(await getFullState(req.userId!));
  }),
);
