import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { authRouter } from './routes/auth.js';
import { meRouter } from './routes/me.js';
import { transfersRouter } from './routes/transfers.js';
import { paymentsRouter } from './routes/payments.js';
import { cardsRouter } from './routes/cards.js';
import { investmentsRouter } from './routes/investments.js';
import { loansRouter } from './routes/loans.js';
import { pocketsRouter } from './routes/pockets.js';
import { miscRouter } from './routes/misc.js';
import { adminRouter } from './routes/admin.js';
import { sipRouter } from './routes/sip.js';
import { pixRouter } from './routes/pix.js';
import { swiftRouter } from './routes/swift.js';
import { productosRouter } from './routes/productos.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: (process.env.CORS_ORIGIN ?? 'http://localhost:3000').split(','),
    credentials: true,
  }),
);
app.use(express.json());
app.use(morgan('tiny'));

// Rate limit global de baja fricción; los endpoints de auth tienen uno más estricto propio.
app.use(
  rateLimit({
    windowMs: 60 * 1000,
    limit: 120,
    standardHeaders: true,
    legacyHeaders: false,
  }),
);

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.use('/api/auth', authRouter);
app.use('/api/me', meRouter);
app.use('/api/transfers', transfersRouter);
app.use('/api/payments', paymentsRouter);
app.use('/api/cards', cardsRouter);
app.use('/api/investments', investmentsRouter);
app.use('/api/loans', loansRouter);
app.use('/api/pockets', pocketsRouter);
app.use('/api/misc', miscRouter);
app.use('/api/admin', adminRouter);
app.use('/api/sip', sipRouter);
app.use('/api/pix', pixRouter);
app.use('/api/swift', swiftRouter);
app.use('/api/productos', productosRouter);

app.use(errorHandler);

const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => {
  console.log(`Kuara API escuchando en http://localhost:${port}`);
});
