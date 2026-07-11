import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { useBank, type ReceiptData } from '../../context/BankContext';
import { useToast } from '../../context/ToastContext';
import { api, ApiClientError } from '../../api/client';
import { fmt, parseGs } from '../../lib/format';
import ReceiptModal from '../../components/ReceiptModal';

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

export default function Pix() {
  const { state, isRemote, refresh } = useBank();
  const { showToast } = useToast();

  const [qrAccountId, setQrAccountId] = useState(() => state.accounts[0]?.id ?? '');
  const [qrUrl, setQrUrl] = useState('');
  const claveActual = state.accounts.find((a) => a.id === qrAccountId)?.alias;

  const [fromAccountId, setFromAccountId] = useState(() => state.accounts[0]?.id ?? '');
  const [clave, setClave] = useState('');
  const [monto, setMonto] = useState('');
  const [concepto, setConcepto] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  const payload = useMemo(() => JSON.stringify({ v: 1, tipo: 'kuara-pix', clave: claveActual ?? '' }), [claveActual]);

  useEffect(() => {
    if (!claveActual) {
      setQrUrl('');
      return;
    }
    let alive = true;
    QRCode.toDataURL(payload, { width: 260, margin: 1, color: { dark: '#17121F', light: '#ffffff' } })
      .then((url) => alive && setQrUrl(url))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [payload, claveActual]);

  if (!isRemote) {
    return (
      <div style={{ ...card, textAlign: 'center', color: '#6B6473' }}>
        PIX necesita el backend real conectado (<code>VITE_API_URL</code>). En el modo demo local no está disponible.
      </div>
    );
  }

  const pagar = async (e: React.FormEvent) => {
    e.preventDefault();
    const montoNum = parseGs(monto);
    if (!clave.trim()) return showToast('Ingresá una clave PIX destino', 'error');
    if (montoNum <= 0) return showToast('Ingresá un monto válido', 'error');

    setSubmitting(true);
    try {
      const res = await api<{ ok: true; receipt: ReceiptData }>('/api/pix/pagar', {
        method: 'POST',
        body: { fromAccountId, clave: clave.trim().toLowerCase(), monto: montoNum, concepto },
      });
      setReceipt(res.receipt);
      setClave('');
      setMonto('');
      setConcepto('');
      showToast('Pago PIX enviado');
      await refresh();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'No se pudo procesar el pago', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ animation: 'kin .3s ease', display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '820px' }}>
      <div style={{ background: '#17121F', color: '#fff', borderRadius: '20px', padding: '24px' }}>
        <div style={{ fontWeight: 800, fontSize: '16px', marginBottom: '6px' }}>📲 PIX</div>
        <p style={{ fontSize: '13.5px', color: 'rgba(255,255,255,.65)', margin: 0 }}>
          Pagá y recibí al instante usando una clave (alias) en vez de CBU/número de cuenta.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div style={{ ...card, textAlign: 'center' }}>
          <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '10px', textAlign: 'left' }}>Cobrar con PIX</div>
          <select value={qrAccountId} onChange={(e) => setQrAccountId(e.target.value)} style={{ ...inputStyle, background: '#fff' }}>
            {state.accounts.map((a) => (
              <option key={a.id} value={a.id}>{a.tipo}</option>
            ))}
          </select>
          {claveActual ? (
            <>
              {qrUrl && <img src={qrUrl} alt="QR PIX" style={{ width: '180px', height: '180px', margin: '0 auto' }} />}
              <div style={{ marginTop: '10px', fontSize: '13.5px', color: '#6B6473' }}>
                Tu clave PIX: <strong style={{ color: '#17121F' }}>{claveActual}</strong>
              </div>
            </>
          ) : (
            <div style={{ fontSize: '13.5px', color: '#6B6473', padding: '20px 0' }}>
              Esta cuenta todavía no tiene una clave configurada. Configurala desde <strong>SIP → Mi código SIP / alias</strong> (es la misma clave para SIP y PIX).
            </div>
          )}
        </div>

        <div style={card}>
          <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '10px' }}>Pagar con PIX</div>
          <form onSubmit={pagar}>
            <label style={labelStyle}>Cuenta de débito</label>
            <select value={fromAccountId} onChange={(e) => setFromAccountId(e.target.value)} style={inputStyle}>
              {state.accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.tipo} — {fmt(a.saldo, a.cur)}</option>
              ))}
            </select>
            <label style={labelStyle}>Clave PIX destino</label>
            <input value={clave} onChange={(e) => setClave(e.target.value)} placeholder="alias.destino" style={inputStyle} />
            <label style={labelStyle}>Monto (Gs)</label>
            <input value={monto} onChange={(e) => setMonto(e.target.value)} placeholder="0" style={inputStyle} />
            <label style={labelStyle}>Concepto</label>
            <input value={concepto} onChange={(e) => setConcepto(e.target.value)} placeholder="Varios" style={inputStyle} />
            <button
              type="submit"
              disabled={submitting}
              style={{ width: '100%', background: '#FF5A36', border: 'none', color: '#fff', fontWeight: 700, padding: '12px', borderRadius: '11px', cursor: submitting ? 'default' : 'pointer', opacity: submitting ? 0.7 : 1 }}
            >
              {submitting ? 'Procesando…' : 'Pagar'}
            </button>
          </form>
        </div>
      </div>

      {receipt && <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />}
    </div>
  );
}
