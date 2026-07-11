import { useState } from 'react';
import { useBank, type ReceiptData } from '../../context/BankContext';
import { useToast } from '../../context/ToastContext';
import { api, ApiClientError } from '../../api/client';
import { fmt, parseUsd } from '../../lib/format';
import ReceiptModal from '../../components/ReceiptModal';

const inputStyle = {
  width: '100%',
  margin: '7px 0 16px',
  padding: '13px 15px',
  border: '1.5px solid rgba(23,18,31,.14)',
  borderRadius: '12px',
  fontSize: '14.5px',
} as const;
const labelStyle = { fontSize: '13px', fontWeight: 700, color: '#3a3342' } as const;

export default function Swift() {
  const { state, isRemote } = useBank();
  const { showToast } = useToast();

  const usdAccount = state.accounts.find((a) => a.cur === 'USD');

  const [amount, setAmount] = useState('');
  const [beneficiario, setBeneficiario] = useState('');
  const [bancoDestino, setBancoDestino] = useState('');
  const [swiftBic, setSwiftBic] = useState('');
  const [ibanOCuenta, setIbanOCuenta] = useState('');
  const [paisDestino, setPaisDestino] = useState('');
  const [concepto, setConcepto] = useState('');
  const [token, setToken] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  if (!isRemote) {
    return (
      <div style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '20px', padding: '32px', textAlign: 'center', color: '#6B6473' }}>
        Los giros SWIFT necesitan el backend real conectado (<code>VITE_API_URL</code>). En el modo demo local no están disponibles.
      </div>
    );
  }

  const amountNum = parseUsd(amount);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usdAccount) {
      showToast('Necesitás una cuenta en dólares para girar por SWIFT', 'error');
      return;
    }
    if (amountNum <= 0) return showToast('Ingresá un monto válido', 'error');
    if (!state.autoToken && !token.trim()) return showToast('Ingresá tu Token de Seguridad', 'error');

    setSubmitting(true);
    try {
      const res = await api<{ ok: true; receipt: ReceiptData }>('/api/swift', {
        method: 'POST',
        body: {
          fromAccountId: usdAccount.id,
          amountUsd: amountNum,
          beneficiario,
          bancoDestino,
          swiftBic,
          ibanOCuenta,
          paisDestino,
          concepto,
          token: state.autoToken ? undefined : token,
        },
      });
      setReceipt(res.receipt);
      setAmount('');
      setBeneficiario('');
      setBancoDestino('');
      setSwiftBic('');
      setIbanOCuenta('');
      setPaisDestino('');
      setConcepto('');
      setToken('');
      showToast('Giro SWIFT enviado con éxito');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'No se pudo procesar el giro', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ animation: 'kin .3s ease', maxWidth: '640px' }}>
      <div style={{ background: '#17121F', color: '#fff', borderRadius: '20px', padding: '24px', marginBottom: '20px' }}>
        <div style={{ fontWeight: 800, fontSize: '16px', marginBottom: '6px' }}>🌐 Giros internacionales SWIFT</div>
        <p style={{ fontSize: '13.5px', color: 'rgba(255,255,255,.65)', margin: 0 }}>
          Enviá dólares a cualquier banco del mundo. Comisión fija de USD 25 · acreditación en 1 a 3 días hábiles.
        </p>
        {usdAccount && (
          <div style={{ marginTop: '14px', fontSize: '13px', color: 'rgba(255,255,255,.8)' }}>
            Disponible en {usdAccount.tipo}: <strong>{fmt(usdAccount.saldo, 'USD')}</strong>
          </div>
        )}
      </div>

      <form onSubmit={submit} style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '20px', padding: '26px' }}>
        <label style={labelStyle}>Monto (USD)</label>
        <input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" style={inputStyle} required />

        <label style={labelStyle}>Beneficiario</label>
        <input value={beneficiario} onChange={(e) => setBeneficiario(e.target.value)} placeholder="Nombre completo o razón social" style={inputStyle} required />

        <label style={labelStyle}>Banco destino</label>
        <input value={bancoDestino} onChange={(e) => setBancoDestino(e.target.value)} placeholder="Ej: Bank of America" style={inputStyle} required />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
          <div>
            <label style={labelStyle}>Código SWIFT/BIC</label>
            <input value={swiftBic} onChange={(e) => setSwiftBic(e.target.value.toUpperCase())} placeholder="BOFAUS3N" style={inputStyle} required />
          </div>
          <div>
            <label style={labelStyle}>País destino</label>
            <input value={paisDestino} onChange={(e) => setPaisDestino(e.target.value)} placeholder="Estados Unidos" style={inputStyle} required />
          </div>
        </div>

        <label style={labelStyle}>IBAN / número de cuenta</label>
        <input value={ibanOCuenta} onChange={(e) => setIbanOCuenta(e.target.value)} placeholder="US64SVBKUS6S3300958879" style={inputStyle} required />

        <label style={labelStyle}>Concepto</label>
        <input value={concepto} onChange={(e) => setConcepto(e.target.value)} placeholder="Pago de servicios, familia, etc." style={inputStyle} />

        {!state.autoToken && (
          <>
            <label style={labelStyle}>Token de Seguridad</label>
            <input value={token} onChange={(e) => setToken(e.target.value)} placeholder="Ingresá los 6 dígitos vigentes" style={inputStyle} required />
          </>
        )}

        <button
          type="submit"
          disabled={submitting}
          style={{ width: '100%', background: '#17121F', border: 'none', color: '#fff', fontWeight: 700, fontSize: '15px', padding: '14px', borderRadius: '12px', cursor: submitting ? 'default' : 'pointer', opacity: submitting ? 0.7 : 1, marginTop: '4px' }}
        >
          {submitting ? 'Procesando…' : `Enviar giro ${amountNum > 0 ? fmt(amountNum, 'USD') : ''}`}
        </button>
      </form>

      {receipt && <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />}
    </div>
  );
}
