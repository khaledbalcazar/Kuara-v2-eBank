import { useEffect, useRef, useState, type ReactNode } from 'react';
import { api, ApiClientError, clearTokens, getTokens, setTokens } from '../api/client';
import { BankContext, type BankContextValue, type BankState, type Card } from './bankTypes';
import { useToast } from './ToastContext';

function emptyState(): BankState {
  return {
    version: 3,
    logged: false,
    opCounter: 0,
    profile: { nombre: '', inicial: '', email: '', doc: '', tel: '', dir: '', nivel: '', biometria: false, notifPush: true, role: 'cliente' },
    accounts: [],
    movements: [],
    cards: [],
    plazos: [],
    loans: [],
    preAprobado: null,
    vencimientos: [],
    notifs: [],
    pockets: [],
    scheduledTransfers: [],
    adminRequests: [],
    autoToken: true,
    sessionLogs: [],
    limits: { dailyGs: 10000000, monthlyGs: 50000000, dailyUsd: 2000, monthlyUsd: 10000 },
    ticketsSoporte: [],
  };
}

function generateTokenCode(): string {
  const steps = Math.floor(Date.now() / 30000);
  const seedNum = (steps * 719231) % 900000;
  return String(100000 + seedNum);
}

function friendlyError(err: unknown): string {
  if (err instanceof ApiClientError) return err.message;
  return 'No pudimos conectar con el servidor. Probá de nuevo en unos segundos.';
}

export function RemoteBankProvider({ children }: { children: ReactNode }) {
  const { showToast } = useToast();
  const [state, setState] = useState<BankState>(emptyState);
  const [loading, setLoading] = useState(true);
  const [tokenCode, setTokenCode] = useState(generateTokenCode);
  const [tokenTimeLeft, setTokenTimeLeft] = useState(() => 30 - (Math.floor(Date.now() / 1000) % 30));
  const stateRef = useRef(state);
  stateRef.current = state;

  // Las operaciones "fire-and-forget" (sin recibo) no tienen forma de reportar
  // errores a quien las llama, así que se avisan acá mismo por toast.
  function reportBackgroundError(err: unknown) {
    showToast(friendlyError(err), 'error');
  }

  useEffect(() => {
    const interval = setInterval(() => {
      const nowMs = Date.now();
      setTokenCode(generateTokenCode());
      setTokenTimeLeft(30 - (Math.floor(nowMs / 1000) % 30));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  async function refreshState() {
    const remote = await api<Omit<BankState, 'logged'>>('/api/me');
    setState((prev) => ({ ...prev, ...remote, logged: true }));
  }

  useEffect(() => {
    const { accessToken } = getTokens();
    if (!accessToken) {
      setLoading(false);
      return;
    }
    refreshState()
      .catch(() => clearTokens())
      .finally(() => setLoading(false));
  }, []);

  async function withReceipt<T extends { ok: true } | { ok: false; error: string }>(fn: () => Promise<T>): Promise<T> {
    try {
      const result = await fn();
      if (result.ok) await refreshState();
      return result;
    } catch (err) {
      return { ok: false, error: friendlyError(err) } as T;
    }
  }

  const value: BankContextValue = {
    state,
    loading,
    isRemote: true,
    tokenCode,
    tokenTimeLeft,
    login: async ({ identifier, password }) => {
      try {
        const data = await api<{ accessToken: string; refreshToken: string }>('/api/auth/login', {
          method: 'POST',
          body: { identifier, password },
        });
        setTokens(data.accessToken, data.refreshToken);
        await refreshState();
        return { ok: true };
      } catch (err) {
        return { ok: false, error: friendlyError(err) };
      }
    },
    register: async ({ nombre, doc, email, password, tel }) => {
      try {
        const data = await api<{ accessToken: string; refreshToken: string }>('/api/auth/register', {
          method: 'POST',
          body: { nombre, doc, email, password, tel },
        });
        setTokens(data.accessToken, data.refreshToken);
        await refreshState();
        return { ok: true };
      } catch (err) {
        return { ok: false, error: friendlyError(err) };
      }
    },
    logout: () => {
      const { refreshToken } = getTokens();
      // best-effort revoke: la sesión local se cierra igual aunque esto falle
      if (refreshToken) api('/api/auth/logout', { method: 'POST', body: { refreshToken } }).catch(() => {});
      clearTokens();
      setState(emptyState());
    },
    resetDemo: () => {
      // En modo remoto los datos viven en la base real; no hay "reset" destructivo desde el cliente.
    },
    markNotifsRead: () => {
      api('/api/me/notifs/mark-read', { method: 'POST' })
        .then(() => refreshState())
        .catch(reportBackgroundError);
    },
    transfer: (args) => withReceipt(() => api('/api/transfers', { method: 'POST', body: args })),
    payService: (args) => withReceipt(() => api('/api/payments/service', { method: 'POST', body: args })),
    payVencimiento: (id, token) => withReceipt(() => api(`/api/payments/vencimiento/${id}`, { method: 'POST', body: { token } })),
    qrPay: (args) => withReceipt(() => api('/api/payments/qr', { method: 'POST', body: args })),
    payCard: (args) => withReceipt(() => api('/api/payments/card', { method: 'POST', body: args })),
    toggleFrozen: (cardId) => {
      api(`/api/cards/${cardId}/freeze`, { method: 'PATCH' })
        .then(() => refreshState())
        .catch(reportBackgroundError);
    },
    toggleExterior: (cardId) => {
      api(`/api/cards/${cardId}/exterior`, { method: 'PATCH' })
        .then(() => refreshState())
        .catch(reportBackgroundError);
    },
    createVirtualCard: async () => {
      try {
        const card = await api<Card>('/api/cards/virtual', { method: 'POST' });
        await refreshState();
        return card;
      } catch (err) {
        reportBackgroundError(err);
        throw err;
      }
    },
    createPlazoFijo: (args) => withReceipt(() => api('/api/investments', { method: 'POST', body: args })),
    rescatarPlazo: (id) => withReceipt(() => api(`/api/investments/${id}/rescatar`, { method: 'POST' })),
    payLoanCuota: (id) => withReceipt(() => api(`/api/loans/${id}/pay`, { method: 'POST' })),
    requestLoan: (args) => withReceipt(() => api('/api/loans/request', { method: 'POST', body: args })),
    updateProfile: (patch) => {
      api('/api/me/profile', { method: 'PATCH', body: patch })
        .then(() => refreshState())
        .catch(reportBackgroundError);
    },
    createPocket: (args) => {
      api('/api/pockets', { method: 'POST', body: args })
        .then(() => refreshState())
        .catch(reportBackgroundError);
    },
    addMoneyToPocket: (id, amount, fromAccountId) =>
      withReceipt(() => api(`/api/pockets/${id}/deposit`, { method: 'POST', body: { amount, accountId: fromAccountId } })),
    withdrawMoneyFromPocket: (id, amount, toAccountId) =>
      withReceipt(() => api(`/api/pockets/${id}/withdraw`, { method: 'POST', body: { amount, accountId: toAccountId } })),
    deletePocket: (id, toAccountId) => {
      api(`/api/pockets/${id}`, { method: 'DELETE', body: { accountId: toAccountId } })
        .then(() => refreshState())
        .catch(reportBackgroundError);
    },
    exchangeCurrency: (args) => withReceipt(() => api('/api/misc/exchange', { method: 'POST', body: args })),
    scheduleTransfer: async (args) => {
      try {
        await api('/api/misc/scheduled-transfers', { method: 'POST', body: args });
        await refreshState();
        return {
          ok: true,
          receipt: {
            nro: 'PROGRAMADA',
            tipo: 'Transferencia programada',
            ts: Date.now(),
            monto: args.amount,
            cur: 'Gs',
            detalle: [
              ['Para', args.to],
              ['Fecha de ejecución', args.fechaProgramada],
              ['Estado', 'Programado'],
            ],
          },
        };
      } catch (err) {
        return { ok: false, error: friendlyError(err) };
      }
    },
    cancelScheduledTransfer: (id) => {
      api(`/api/misc/scheduled-transfers/${id}`, { method: 'DELETE' })
        .then(() => refreshState())
        .catch(reportBackgroundError);
    },
    addAdminRequest: (req) => {
      api('/api/misc/admin-requests', { method: 'POST', body: req })
        .then(() => refreshState())
        .catch(reportBackgroundError);
    },
    resolveAdminRequest: (id, action) => {
      api(`/api/admin/requests/${id}/resolve`, { method: 'POST', body: { action } })
        .then(() => refreshState())
        .catch(reportBackgroundError);
    },
    toggleAutoToken: () => {
      api('/api/me/auto-token', { method: 'PATCH' })
        .then(() => refreshState())
        .catch(reportBackgroundError);
    },
    unifySudamerisAccount: async () => ({ ok: false, error: 'Este trámite no está disponible en el modo backend real todavía.' }),
    updateLimits: (limits) => {
      api('/api/me/limits', { method: 'PATCH', body: limits })
        .then(() => refreshState())
        .catch(reportBackgroundError);
    },
    addTicketSoporte: (ticket) => {
      api('/api/misc/tickets', { method: 'POST', body: ticket })
        .then(() => refreshState())
        .catch(reportBackgroundError);
    },
  };

  return <BankContext.Provider value={value}>{children}</BankContext.Provider>;
}
