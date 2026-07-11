import { Router } from 'express';
import { prisma } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncRoute, ApiError } from '../middleware/errorHandler.js';

export const cardsRouter = Router();
cardsRouter.use(requireAuth);

async function ownCard(userId: string, cardId: string) {
  const card = await prisma.card.findFirst({ where: { id: cardId, userId } });
  if (!card) throw new ApiError(404, 'Tarjeta no encontrada');
  return card;
}

cardsRouter.patch(
  '/:id/freeze',
  asyncRoute(async (req, res) => {
    const card = await ownCard(req.userId!, req.params.id);
    const updated = await prisma.card.update({ where: { id: card.id }, data: { frozen: !card.frozen } });
    await prisma.notif.create({
      data: { userId: req.userId!, text: `${card.frozen ? 'Descongelaste' : 'Congelaste'} tu ${card.nombre}.` },
    });
    res.json(updated);
  }),
);

cardsRouter.patch(
  '/:id/exterior',
  asyncRoute(async (req, res) => {
    const card = await ownCard(req.userId!, req.params.id);
    const updated = await prisma.card.update({ where: { id: card.id }, data: { exterior: !card.exterior } });
    res.json(updated);
  }),
);

cardsRouter.post(
  '/virtual',
  asyncRoute(async (req, res) => {
    const last4 = String(1000 + Math.floor(Math.random() * 9000));
    const card = await prisma.card.create({
      data: {
        userId: req.userId!,
        red: 'VISA',
        nombre: 'Kuara Virtual',
        last4,
        tipo: 'Virtual',
        saldo: 0,
        venc: '07/29',
        bg: 'linear-gradient(135deg,#6D28D9,#A855F7)',
        exterior: true,
      },
    });
    await prisma.notif.create({ data: { userId: req.userId!, text: `Creaste una tarjeta virtual terminada en ${last4}.` } });
    res.status(201).json(card);
  }),
);
