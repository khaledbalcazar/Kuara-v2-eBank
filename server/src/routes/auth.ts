import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { prisma } from '../db.js';
import { asyncRoute, ApiError } from '../middleware/errorHandler.js';
import {
  hashToken,
  REFRESH_TOKEN_TTL_MS,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../lib/tokens.js';
import { requireAuth } from '../middleware/auth.js';
import { seedNewUser, seedNewEmpresaUser } from '../lib/seedUser.js';

export const authRouter = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Demasiados intentos. Probá de nuevo en unos minutos.' },
});

const registerSchema = z.object({
  nombre: z.string().trim().min(3, 'Ingresá tu nombre completo'),
  doc: z.string().trim().min(5, 'Ingresá un número de documento válido'),
  email: z.string().trim().email('Ingresá un email válido'),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
  tel: z.string().trim().optional(),
  tipoCuenta: z.enum(['personal', 'empresa']).optional().default('personal'),
  razonSocial: z.string().trim().optional(),
  ruc: z.string().trim().optional(),
});

const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'Ingresá tu email o documento'),
  password: z.string().min(1, 'Ingresá tu contraseña'),
});

async function issueSession(userId: string, ip?: string) {
  const accessToken = signAccessToken(userId);
  const refreshToken = signRefreshToken(userId);
  await prisma.refreshToken.create({
    data: {
      userId,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
    },
  });
  await prisma.sessionLog.create({ data: { userId, ip } });
  return { accessToken, refreshToken };
}

authRouter.post(
  '/register',
  authLimiter,
  asyncRoute(async (req, res) => {
    const body = registerSchema.parse(req.body);

    const existing = await prisma.user.findFirst({
      where: { OR: [{ email: body.email.toLowerCase() }, { doc: body.doc }] },
    });
    if (existing) throw new ApiError(409, 'Ya existe una cuenta con ese email o documento');

    const passwordHash = await bcrypt.hash(body.password, 12);
    const inicial = body.nombre
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('');

    const user = await prisma.user.create({
      data: {
        nombre: body.nombre.trim(),
        inicial,
        email: body.email.toLowerCase(),
        doc: body.doc.trim(),
        tel: body.tel?.trim(),
        passwordHash,
        tipoCuenta: body.tipoCuenta,
        razonSocial: body.tipoCuenta === 'empresa' ? body.razonSocial?.trim() : undefined,
        ruc: body.tipoCuenta === 'empresa' ? body.ruc?.trim() : undefined,
      },
    });

    if (body.tipoCuenta === 'empresa') {
      await seedNewEmpresaUser(user.id);
    } else {
      await seedNewUser(user.id);
    }

    const { accessToken, refreshToken } = await issueSession(user.id, req.ip);
    res.status(201).json({ accessToken, refreshToken, userId: user.id });
  }),
);

authRouter.post(
  '/login',
  authLimiter,
  asyncRoute(async (req, res) => {
    const body = loginSchema.parse(req.body);
    const identifier = body.identifier.trim();
    const user = await prisma.user.findFirst({ where: { OR: [{ email: identifier.toLowerCase() }, { doc: identifier }] } });
    if (!user) throw new ApiError(401, 'Email/documento o contraseña incorrectos');

    const valid = await bcrypt.compare(body.password, user.passwordHash);
    if (!valid) throw new ApiError(401, 'Email/documento o contraseña incorrectos');

    const { accessToken, refreshToken } = await issueSession(user.id, req.ip);
    res.json({ accessToken, refreshToken, userId: user.id });
  }),
);

authRouter.post(
  '/refresh',
  asyncRoute(async (req, res) => {
    const { refreshToken } = req.body as { refreshToken?: string };
    if (!refreshToken) throw new ApiError(400, 'Falta el refresh token');

    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      throw new ApiError(401, 'Refresh token inválido o expirado');
    }

    const tokenHash = hashToken(refreshToken);
    const stored = await prisma.refreshToken.findUnique({ where: { tokenHash } });
    if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
      throw new ApiError(401, 'La sesión ya no es válida, iniciá sesión de nuevo');
    }

    // Rotación: se revoca el token usado y se emite uno nuevo.
    await prisma.refreshToken.update({ where: { id: stored.id }, data: { revokedAt: new Date() } });
    const { accessToken, refreshToken: newRefreshToken } = await issueSession(payload.sub, req.ip);
    res.json({ accessToken, refreshToken: newRefreshToken });
  }),
);

authRouter.post(
  '/logout',
  asyncRoute(async (req, res) => {
    const { refreshToken } = req.body as { refreshToken?: string };
    if (refreshToken) {
      await prisma.refreshToken.updateMany({
        where: { tokenHash: hashToken(refreshToken) },
        data: { revokedAt: new Date() },
      });
    }
    res.status(204).end();
  }),
);

authRouter.post(
  '/change-password',
  requireAuth,
  asyncRoute(async (req, res) => {
    const schema = z.object({
      currentPassword: z.string().min(1),
      newPassword: z.string().min(8, 'La nueva contraseña debe tener al menos 8 caracteres'),
    });
    const { currentPassword, newPassword } = schema.parse(req.body);
    const user = await prisma.user.findUniqueOrThrow({ where: { id: req.userId! } });
    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) throw new ApiError(401, 'La contraseña actual no es correcta');

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });
    // Revocar todas las sesiones activas al cambiar la contraseña.
    await prisma.refreshToken.updateMany({ where: { userId: user.id, revokedAt: null }, data: { revokedAt: new Date() } });
    res.status(204).end();
  }),
);
