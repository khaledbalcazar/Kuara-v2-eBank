import { useEffect, useState } from 'react';
import { useBank } from '../../context/BankContext';
import { useToast } from '../../context/ToastContext';
import { api, ApiClientError } from '../../api/client';
import { fmt, parseGs } from '../../lib/format';

interface Regla {
  id: string;
  pocketId: string;
  accountId: string;
  monto: number;
  frecuencia: 'Semanal' | 'Mensual';
  activa: boolean;
  ultimaEjecucion: string | null;
  creada: string;
}

const inputStyle = {
  width: '100%',
  margin: '6px 0 14px',
  padding: '12px 14px',
  border: '1.5px solid rgba(23,18,31,.14)',
  borderRadius: '11px',
  fontSize: '14px',
} as const;
const labelStyle = { fontSize: '12.5px', fontWeight: 700, color: '#3a3342' } as const;
const card = { background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '20px', padding: '24px' } as const;

export default function AhorroProgramado() {
  const { state, isRemote, refresh } = useBank();
  const { showToast } = useToast();

  const [reglas, setReglas] = useState<Regla[]>([]);
  const [pocketId, setPocketId] = useState(() => state.pockets[0]?.id ?? '');
  const [accountId, setAccountId] = useState(() => state.accounts[0]?.id ?? '');
  const [monto, setMonto] = useState('');
  const [frecuencia, setFrecuencia] = useState<'Semanal' | 'Mensual'>('Mensual');
  const [creating, setCreating] = useState(false);
  const [runningId, setRunningId] = useState<string | null>(null);

  async function load() {
    try {
      const data = await api<Regla[]>('/api/productos/ahorro-programado');
      setReglas(data);
    } catch {
      // lista vacía si falla
    }
  }

  useEffect(() => {
    if (isRemote) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRemote]);

  if (!isRemote) {
    return (
      <div style={{ ...card, textAlign: 'center', color: '#6B6473' }}>
        El Ahorro Programado necesita el backend real conectado (<code>VITE_API_URL</code>). En el modo demo local no está disponible.
      </div>
    );
  }

  if (state.pockets.length === 0) {
    return (
      <div style={{ ...card, textAlign: 'center', color: '#6B6473' }}>
        Primero creá una meta de ahorro (cajita) desde <strong>Cuentas</strong> para poder programar depósitos automáticos hacia ella.
      </div>
    );
  }

  const crear = async () => {
    const montoNum = parseGs(monto);
    if (montoNum <= 0) return showToast('Ingresá un monto válido', 'error');
    setCreating(true);
    try {
      await api('/api/productos/ahorro-programado', { method: 'POST', body: { pocketId, accountId, monto: montoNum, frecuencia } });
      showToast('Ahorro programado creado');
      setMonto('');
      await load();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'No se pudo crear la regla', 'error');
    } finally {
      setCreating(false);
    }
  };

  const ejecutar = async (id: string) => {
    setRunningId(id);
    try {
      const res = await api<{ ok: true; montoDepositado: number }>(`/api/productos/ahorro-programado/${id}/ejecutar`, { method: 'POST' });
      showToast(`Se depositó ${fmt(res.montoDepositado, 'Gs')} en tu meta`);
      await Promise.all([load(), refresh()]);
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'No se pudo ejecutar', 'error');
    } finally {
      setRunningId(null);
    }
  };

  const cancelar = async (id: string) => {
    try {
      await api(`/api/productos/ahorro-programado/${id}`, { method: 'DELETE' });
      await load();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'No se pudo cancelar', 'error');
    }
  };

  const activas = reglas.filter((r) => r.activa);

  return (
    <div style={{ animation: 'kin .3s ease', display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '760px' }}>
      <div style={{ background: '#17121F', color: '#fff', borderRadius: '20px', padding: '24px' }}>
        <div style={{ fontWeight: 800, fontSize: '16px', marginBottom: '6px' }}>💼 Ahorro Programado</div>
        <p style={{ fontSize: '13.5px', color: 'rgba(255,255,255,.65)', margin: 0 }}>
          Programá depósitos automáticos hacia tus metas de ahorro. Como todavía no hay un proceso en segundo plano corriendo,
          cada ejecución se dispara manualmente con el botón "Ejecutar ahora" (simula lo que haría el proceso automático en producción).
        </p>
      </div>

      <div style={card}>
        <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '10px' }}>Nueva regla de ahorro</div>
        <label style={labelStyle}>Meta de ahorro</label>
        <select value={pocketId} onChange={(e) => setPocketId(e.target.value)} style={inputStyle}>
          {state.pockets.map((p) => (
            <option key={p.id} value={p.id}>{p.nombre}</option>
          ))}
        </select>
        <label style={labelStyle}>Cuenta de origen</label>
        <select value={accountId} onChange={(e) => setAccountId(e.target.value)} style={inputStyle}>
          {state.accounts.map((a) => (
            <option key={a.id} value={a.id}>{a.tipo} — {fmt(a.saldo, a.cur)}</option>
          ))}
        </select>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
          <div>
            <label style={labelStyle}>Monto por depósito</label>
            <input value={monto} onChange={(e) => setMonto(e.target.value)} placeholder="50.000" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Frecuencia</label>
            <select value={frecuencia} onChange={(e) => setFrecuencia(e.target.value as 'Semanal' | 'Mensual')} style={inputStyle}>
              <option value="Semanal">Semanal</option>
              <option value="Mensual">Mensual</option>
            </select>
          </div>
        </div>
        <button
          onClick={crear}
          disabled={creating}
          style={{ width: '100%', background: '#FF5A36', border: 'none', color: '#fff', fontWeight: 700, padding: '12px', borderRadius: '11px', cursor: creating ? 'default' : 'pointer', opacity: creating ? 0.7 : 1 }}
        >
          {creating ? 'Creando…' : 'Programar ahorro'}
        </button>
      </div>

      <div style={card}>
        <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '12px' }}>Mis reglas activas</div>
        {activas.length === 0 ? (
          <div style={{ color: '#6B6473', fontSize: '13.5px', textAlign: 'center', padding: '16px 0' }}>No tenés ahorros programados.</div>
        ) : (
          activas.map((r) => {
            const pocket = state.pockets.find((p) => p.id === r.pocketId);
            return (
              <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid rgba(23,18,31,.06)' }}>
                <div>
                  <div style={{ fontWeight: 700 }}>{fmt(r.monto, 'Gs')} · {r.frecuencia} → {pocket?.nombre ?? 'Meta'}</div>
                  <div style={{ fontSize: '12px', color: '#6B6473' }}>
                    {r.ultimaEjecucion ? `Última ejecución: ${new Date(r.ultimaEjecucion).toLocaleDateString('es-PY')}` : 'Todavía sin ejecutar'}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => ejecutar(r.id)}
                    disabled={runningId === r.id}
                    style={{ background: '#FDF6F1', border: 'none', fontWeight: 700, fontSize: '12.5px', padding: '8px 14px', borderRadius: '9px', cursor: runningId === r.id ? 'default' : 'pointer' }}
                  >
                    {runningId === r.id ? '...' : 'Ejecutar ahora'}
                  </button>
                  <button
                    onClick={() => cancelar(r.id)}
                    style={{ background: 'none', border: '1.5px solid rgba(23,18,31,.14)', fontWeight: 700, fontSize: '12.5px', padding: '8px 12px', borderRadius: '9px', cursor: 'pointer' }}
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
