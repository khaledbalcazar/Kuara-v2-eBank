import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncRoute, ApiError } from '../middleware/errorHandler.js';
import { assertSecurityToken } from '../lib/securityToken.js';
import { audit, nextOpNumber, notify } from '../lib/audit.js';

export const swiftRouter = Router();
swiftRouter.use(requireAuth);

const swiftSchema = z.object({
  fromAccountId: z.string(),
  amountUsd: z.number().positive(),
  swiftBic: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{8}([A-Z0-9]{3})?$/, 'Código SWIFT/BIC inválido (8 u 11 caracteres)'),
  beneficiario: z.string().trim().min(2),
  bancoDestino: z.string().trim().min(2),
  ibanOCuenta: z.string().trim().min(4),
  paisDestino: z.string().trim().min(2),
  concepto: z.string().trim().optional().default(''),
  token: z.string().optional(),
});

// Comisión fija simulada por transferencia SWIFT (Kuara la absorbe parcialmente vs. bancos tradicionales).
const COMISION_SWIFT_USD = 25;

swiftRouter.post(
  '/',
  asyncRoute(async (req, res) => {
    const body = swiftSchema.parse(req.body);
    const userId = req.userId!;

    const receipt = await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUniqueOrThrow({ where: { id: userId } });
      assertSecurityToken(user.autoToken, body.token);

      const acc = await tx.account.findFirst({ where: { id: body.fromAccountId, userId, cur: 'USD' } });
      if (!acc) throw new ApiError(404, 'Elegí una cuenta en dólares para el giro internacional');

      const total = body.amountUsd + COMISION_SWIFT_USD;
      if (total > acc.saldo) throw new ApiError(400, `Saldo insuficiente (incluye comisión de USD ${COMISION_SWIFT_USD})`);

      await tx.account.update({ where: { id: acc.id }, data: { saldo: { decrement: total } } });
      await tx.movement.create({
        data: { accountId: acc.id, d: `Giro SWIFT a ${body.beneficiario}`, c: 'Internacional', m: -body.amountUsd, cur: 'USD', ic: '🌐' },
      });
      await tx.movement.create({
        data: { accountId: acc.id, d: 'Comisión giro SWIFT', c: 'Comisiones', m: -COMISION_SWIFT_USD, cur: 'USD', ic: '🌐' },
      });

      const nro = await nextOpNumber(tx, userId);
      await notify(tx, userId, `Enviaste un giro SWIFT de USD ${body.amountUsd.toLocaleString('en-US')} a ${body.beneficiario}.`);
      await audit(tx, userId, 'swift_transfer', `${body.swiftBic} -> ${body.beneficiario}: USD ${body.amountUsd}`, req.ip);

      return {
        nro,
        tipo: 'Giro internacional SWIFT',
        ts: Date.now(),
        monto: body.amountUsd,
        cur: 'USD',
        detalle: [
          ['Beneficiario', body.beneficiario],
          ['Banco destino', body.bancoDestino],
          ['Código SWIFT/BIC', body.swiftBic],
          ['IBAN / Cuenta', body.ibanOCuenta],
          ['País destino', body.paisDestino],
          ['Concepto', body.concepto || 'Varios'],
          ['Comisión', `USD ${COMISION_SWIFT_USD}`],
          ['Tiempo estimado de acreditación', '1 a 3 días hábiles'],
        ],
      };
    });

    res.json({ ok: true, receipt });
  }),
);
