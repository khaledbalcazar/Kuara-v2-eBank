import type { ReactNode } from 'react';
import { isRemoteMode } from '../api/client';
import { LocalBankProvider } from './LocalBankContext';
import { RemoteBankProvider } from './RemoteBankContext';

export { useBank } from './bankTypes';
export type * from './bankTypes';

/**
 * Elige la fuente de datos en tiempo de build/despliegue:
 * - VITE_API_URL configurada → banca real contra el backend (Postgres/SQLite vía Prisma).
 * - sin configurar → demo 100% frontend con estado en localStorage (para GitHub Pages).
 */
export function BankProvider({ children }: { children: ReactNode }) {
  return isRemoteMode() ? <RemoteBankProvider>{children}</RemoteBankProvider> : <LocalBankProvider>{children}</LocalBankProvider>;
}
