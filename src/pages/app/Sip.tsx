import { useEffect, useState } from 'react';
import { useBank, type ReceiptData } from '../../context/BankContext';
import { useToast } from '../../context/ToastContext';
import { api, ApiClientError } from '../../api/client';
import { fmt, parseGs } from '../../lib/format';
import ReceiptModal from '../../components/ReceiptModal';

interface PaymentRequest {
  id: string;
  codigo: string;
  monto: number;
  concepto: string;
  deudor: string;
  estado: 'Pendiente' | 'Pagado' | 'Cancelado';
  fecha: string;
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

export default function Sip() {
  const { state, isRemote, transfer, refresh } = useBank();
  const { showToast } = useToast();

  const [aliasAccountId, setAliasAccountId] = useState(() => state.accounts[0]?.id ?? '');
  const [aliasInput, setAliasInput] = useState('');
  const [savingAlias, setSavingAlias] = useState(false);

  const [pagameAccountId, setPagameAccountId] = useState(() => state.accounts[0]?.id ?? '');
  const [pagameMonto, setPagameMonto] = useState('');
  const [pagameConcepto, setPagameConcepto] = useState('');
  const [pagameDeudor, setPagameDeudor] = useState('');
  const [creatingPagame, setCreatingPagame] = useState(false);
  const [requests, setRequests] = useState<PaymentRequest[]>([]);

  const [payCode, setPayCode] = useState('');
  const [payAccountId, setPayAccountId] = useState(() => state.accounts[0]?.id ?? '');
  const [paying, setPaying] = useState(false);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  const [refundingId, setRefundingId] = useState<string | null>(null);

  async function loadRequests() {
    try {
      const data = await api<{ accounts: typeof state.accounts; paymentRequests: PaymentRequest[] }>('/api/sip');
      setRequests(data.paymentRequests);
    } catch {
      // silencioso: la lista simplemente queda vacía
    }
  }

  useEffect(() => {
    if (isRemote) loadRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRemote]);

  if (!isRemote) {
    return (
      <div style={{ ...card, textAlign: 'center', color: '#6B6473' }}>
        SIP (Pagos Instantáneos BCP) necesita el backend real conectado (<code>VITE_API_URL</code>). En el modo demo local no está disponible.
      </div>
    );
  }

  const currentAlias = state.accounts.find((a) => a.id === aliasAccountId)?.alias;

  const saveAlias = async () => {
    if (!/^[a-z0-9.]{4,20}$/.test(aliasInput.trim().toLowerCase())) {
      showToast('El alias debe tener 4-20 caracteres: minúsculas, números y puntos', 'error');
      return;
    }
    setSavingAlias(true);
    try {
      await api(`/api/sip/alias`, { method: 'PATCH', body: { accountId: aliasAccountId, alias: aliasInput.trim() } });
      showToast('Alias / código SIP actualizado');
      setAliasInput('');
      await refresh();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'No se pudo guardar el alias', 'error');
    } finally {
      setSavingAlias(false);
    }
  };

  const createPagame = async (e: React.FormEvent) => {
    e.preventDefault();
    const monto = parseGs(pagameMonto);
    if (monto <= 0 || !pagameConcepto.trim() || !pagameDeudor.trim()) {
      showToast('Completá monto, concepto y a quién se lo pedís', 'error');
      return;
    }
    setCreatingPagame(true);
    try {
      await api('/api/sip/pagame', { method: 'POST', body: { accountId: pagameAccountId, monto, concepto: pagameConcepto, deudor: pagameDeudor } });
      showToast('Solicitud de pago creada');
      setPagameMonto('');
      setPagameConcepto('');
      setPagameDeudor('');
      loadRequests();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'No se pudo crear la solicitud', 'error');
    } finally {
      setCreatingPagame(false);
    }
  };

  const cancelPagame = async (id: string) => {
    try {
      await api(`/api/sip/pagame/${id}/cancelar`, { method: 'POST' });
      loadRequests();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'No se pudo cancelar', 'error');
    }
  };

  const payWithCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payCode.trim()) return showToast('Ingresá un código Pagame', 'error');
    setPaying(true);
    try {
      const res = await api<{ ok: true; receipt: ReceiptData }>('/api/sip/pagame/pagar', {
        method: 'POST',
        body: { codigo: payCode.trim(), fromAccountId: payAccountId },
      });
      setReceipt(res.receipt);
      setPayCode('');
      showToast('Pago realizado con éxito');
      await refresh();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'No se pudo procesar el pago', 'error');
    } finally {
      setPaying(false);
    }
  };

  const incomingMovements = state.movements.filter((m) => m.m > 0 && (m.c === 'Transferencia' || m.c === 'Ingreso')).slice(0, 8);

  const devolver = async (movementId: string, monto: number, accountId: string, descripcion: string) => {
    setRefundingId(movementId);
    const contraparte = descripcion.replace(/^Transferencia recibida\s*—\s*/i, '').trim() || 'contraparte';
    const res = await transfer({ fromId: accountId, to: contraparte, amount: monto, concept: 'Devolución SIP' });
    setRefundingId(null);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    showToast('Devolución enviada');
  };

  return (
    <div style={{ animation: 'kin .3s ease', display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '820px' }}>
      <div style={{ background: '#17121F', color: '#fff', borderRadius: '20px', padding: '24px' }}>
        <div style={{ fontWeight: 800, fontSize: '16px', marginBottom: '6px' }}>⚡ SIP — Pagos Instantáneos BCP</div>
        <p style={{ fontSize: '13.5px', color: 'rgba(255,255,255,.65)', margin: 0 }}>
          Tu alias, tus solicitudes de cobro (Pagame) y tus devoluciones, todo en un solo lugar.
        </p>
      </div>

      <div style={card}>
        <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '10px' }}>Mi código SIP / alias</div>
        <select value={aliasAccountId} onChange={(e) => setAliasAccountId(e.target.value)} style={{ ...inputStyle, background: '#fff' }}>
          {state.accounts.map((a) => (
            <option key={a.id} value={a.id}>{a.tipo} — {a.numero}</option>
          ))}
        </select>
        <div style={{ fontSize: '13.5px', color: '#6B6473', marginBottom: '10px' }}>
          Alias actual: <strong style={{ color: '#17121F' }}>{currentAlias ?? 'sin configurar'}</strong>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <input value={aliasInput} onChange={(e) => setAliasInput(e.target.value)} placeholder="ej: juan.perez" style={{ ...inputStyle, margin: 0, flex: 1 }} />
          <button
            onClick={saveAlias}
            disabled={savingAlias}
            style={{ background: '#FF5A36', border: 'none', color: '#fff', fontWeight: 700, padding: '0 20px', borderRadius: '11px', cursor: savingAlias ? 'default' : 'pointer', opacity: savingAlias ? 0.7 : 1 }}
          >
            {savingAlias ? '...' : 'Guardar'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div style={card}>
          <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '10px' }}>Pagame (solicitar cobro)</div>
          <form onSubmit={createPagame}>
            <label style={labelStyle}>Cuenta destino</label>
            <select value={pagameAccountId} onChange={(e) => setPagameAccountId(e.target.value)} style={inputStyle}>
              {state.accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.tipo}</option>
              ))}
            </select>
            <label style={labelStyle}>Monto (Gs)</label>
            <input value={pagameMonto} onChange={(e) => setPagameMonto(e.target.value)} placeholder="50.000" style={inputStyle} />
            <label style={labelStyle}>Concepto</label>
            <input value={pagameConcepto} onChange={(e) => setPagameConcepto(e.target.value)} placeholder="Cena del sábado" style={inputStyle} />
            <label style={labelStyle}>¿A quién se lo pedís?</label>
            <input value={pagameDeudor} onChange={(e) => setPagameDeudor(e.target.value)} placeholder="Nombre o alias" style={inputStyle} />
            <button
              type="submit"
              disabled={creatingPagame}
              style={{ width: '100%', background: '#17121F', border: 'none', color: '#fff', fontWeight: 700, padding: '12px', borderRadius: '11px', cursor: creatingPagame ? 'default' : 'pointer', opacity: creatingPagame ? 0.7 : 1 }}
            >
              {creatingPagame ? 'Creando…' : 'Crear solicitud'}
            </button>
          </form>

          {requests.length > 0 && (
            <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {requests.map((r) => (
                <div key={r.id} style={{ background: '#FDF6F1', borderRadius: '10px', padding: '10px 12px', fontSize: '12.5px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                    <span>{fmt(r.monto, 'Gs')} — {r.deudor}</span>
                    <span style={{ color: r.estado === 'Pendiente' ? '#159A6B' : '#6B6473' }}>{r.estado}</span>
                  </div>
                  <div style={{ color: '#6B6473', marginTop: '2px' }}>Código: {r.codigo} · {r.concepto}</div>
                  {r.estado === 'Pendiente' && (
                    <button onClick={() => cancelPagame(r.id)} style={{ marginTop: '6px', background: 'none', border: 'none', color: '#D64545', fontWeight: 700, cursor: 'pointer', fontSize: '12px', padding: 0 }}>
                      Cancelar
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={card}>
          <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '10px' }}>Pagar con código SIP</div>
          <form onSubmit={payWithCode}>
            <label style={labelStyle}>Cuenta de débito</label>
            <select value={payAccountId} onChange={(e) => setPayAccountId(e.target.value)} style={inputStyle}>
              {state.accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.tipo} — {fmt(a.saldo, a.cur)}</option>
              ))}
            </select>
            <label style={labelStyle}>Código Pagame</label>
            <input value={payCode} onChange={(e) => setPayCode(e.target.value.toUpperCase())} placeholder="SIP-XXXXXX" style={inputStyle} />
            <button
              type="submit"
              disabled={paying}
              style={{ width: '100%', background: '#FF5A36', border: 'none', color: '#fff', fontWeight: 700, padding: '12px', borderRadius: '11px', cursor: paying ? 'default' : 'pointer', opacity: paying ? 0.7 : 1 }}
            >
              {paying ? 'Procesando…' : 'Pagar'}
            </button>
          </form>

          <div style={{ marginTop: '20px', fontWeight: 700, fontSize: '15px', marginBottom: '8px' }}>Devoluciones</div>
          {incomingMovements.length === 0 ? (
            <div style={{ color: '#6B6473', fontSize: '13px' }}>No tenés ingresos recientes para devolver.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {incomingMovements.map((m) => (
                <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#FDF6F1', borderRadius: '10px', padding: '9px 12px', fontSize: '12.5px' }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{m.d}</div>
                    <div style={{ color: '#6B6473' }}>{fmt(m.m, m.cur)}</div>
                  </div>
                  <button
                    onClick={() => devolver(m.id, m.m, m.accountId, m.d)}
                    disabled={refundingId === m.id}
                    style={{ background: 'none', border: '1.5px solid rgba(23,18,31,.14)', borderRadius: '8px', padding: '6px 10px', fontWeight: 700, fontSize: '11.5px', cursor: refundingId === m.id ? 'default' : 'pointer' }}
                  >
                    {refundingId === m.id ? '...' : 'Devolver'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {receipt && <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />}
    </div>
  );
}
