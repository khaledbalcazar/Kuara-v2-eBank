import type { Prisma } from '@prisma/client';

type Tx = Prisma.TransactionClient;

export async function audit(tx: Tx, userId: string, action: string, detail: string, ip?: string | null) {
  await tx.auditLog.create({ data: { userId, action, detail, ip: ip ?? undefined } });
}

export async function notify(tx: Tx, userId: string, text: string) {
  await tx.notif.create({ data: { userId, text } });
}

export async function nextOpNumber(tx: Tx, userId: string): Promise<string> {
  const user = await tx.user.update({
    where: { id: userId },
    data: { opCounter: { increment: 1 } },
    select: { opCounter: true },
  });
  return 'OP-' + String(user.opCounter).padStart(7, '0');
}
