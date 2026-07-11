import { describe, expect, it, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import express from 'express';
import { authRouter } from '../routes/auth.js';
import { meRouter } from '../routes/me.js';
import { transfersRouter } from '../routes/transfers.js';
import { errorHandler } from '../middleware/errorHandler.js';
import { prisma } from '../db.js';

const app = express();
app.use(express.json());
app.use('/api/auth', authRouter);
app.use('/api/me', meRouter);
app.use('/api/transfers', transfersRouter);
app.use(errorHandler);

let token: string;

beforeAll(async () => {
  const email = `test-${Date.now()}@kuara.test`;
  const res = await request(app)
    .post('/api/auth/register')
    .send({ nombre: 'Test User', doc: String(Date.now()), email, password: 'password123' });
  token = res.body.accessToken;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('transfers', () => {
  it('rejects a transfer larger than the account balance', async () => {
    const me = await request(app).get('/api/me').set('Authorization', `Bearer ${token}`);
    const account = me.body.accounts[0];

    const res = await request(app)
      .post('/api/transfers')
      .set('Authorization', `Bearer ${token}`)
      .send({ fromId: account.id, to: 'alguien.py', amount: account.saldo + 1_000_000, concept: 'test' });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/insuficiente/i);
  });

  it('debits the account atomically on a valid transfer', async () => {
    const before = await request(app).get('/api/me').set('Authorization', `Bearer ${token}`);
    const account = before.body.accounts[0];

    const res = await request(app)
      .post('/api/transfers')
      .set('Authorization', `Bearer ${token}`)
      .send({ fromId: account.id, to: 'alguien.py', amount: 1000, concept: 'test' });

    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);

    const after = await request(app).get('/api/me').set('Authorization', `Bearer ${token}`);
    const updated = after.body.accounts.find((a: { id: string }) => a.id === account.id);
    expect(updated.saldo).toBe(account.saldo - 1000);
  });
});
