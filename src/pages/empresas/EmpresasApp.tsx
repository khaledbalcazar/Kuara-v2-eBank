import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBank, type ReceiptData } from '../../context/BankContext';
import { useToast } from '../../context/ToastContext';
import { fmt, fmtWhen, parseGs } from '../../lib/format';
import ReceiptModal from '../../components/ReceiptModal';

export default function EmpresasApp() {
  const navigate = useNavigate();
  const { state, loading, logout, transfer } = useBank();
  const { showToast } = useToast();

  const [tfAccount, setTfAccount] = useState(() => state.accounts[0]?.id ?? '');
  const [tfTo, setTfTo] = useState('');
  const [tfAmount, setTfAmount] = useState('');
  const [tfConcept, setTfConcept] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  if (loading) return <div style={{ minHeight: '100vh', background: '#0b0f19' }} />;

  if (!state.logged) {
    navigate('/empresas/ingresar');
    return null;
  }

  if (state.profile.tipoCuenta !== 'empresa') {
    return (
      <div style={{ minHeight: '100vh', background: '#0b0f19', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
        <div style={{ maxWidth: '420px', padding: '20px' }}>
          <div style={{ fontSize: '40px', marginBottom: '16px' }}>🏢</div>
          <h1 style={{ fontFamily: "'Sora'", fontSize: '22px', fontWeight: 800, margin: '0 0 10px' }}>Esta es una cuenta personal</h1>
          <p style={{ color: '#94a3b8', fontSize: '14.5px', margin: '0 0 24px' }}>
            {state.profile.email} inició sesión correctamente, pero es una cuenta de persona física, no una cuenta empresa.
          </p>
          <button onClick={() => { logout(); navigate('/empresas/ingresar'); }} style={{ background: '#3B82F6', border: 'none', color: '#fff', padding: '12px 24px', borderRadius: '12px', fontWeight: 700, cursor: 'pointer' }}>
            Cerrar sesión e intentar con una cuenta empresa
          </button>
        </div>
      </div>
    );
  }

  const account = state.accounts.find((a) => a.id === tfAccount) ?? state.accounts[0];
  const amountNum = parseGs(tfAmount);

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (amountNum <= 0) {
      showToast('Ingresá un monto válido', 'error');
      return;
    }
    setSubmitting(true);
    const res = await transfer({ fromId: tfAccount, to: tfTo, amount: amountNum, concept: tfConcept });
    setSubmitting(false);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    setReceipt(res.receipt);
    setTfTo('');
    setTfAmount('');
    setTfConcept('');
    showToast('Transferencia enviada con éxito');
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0b0f19', color: '#f1f5f9', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <header style={{ background: '#111827', borderBottom: '1px solid #1f2937', padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#3B82F6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: 800 }}>🏢</div>
          <div>
            <span style={{ fontFamily: "'Sora'", fontWeight: 800, fontSize: '18px', color: '#fff' }}>{state.profile.razonSocial || 'Kuara Empresas'}</span>
            <span style={{ fontSize: '11px', background: '#1e293b', color: '#94a3b8', padding: '2px 8px', borderRadius: '6px', marginLeft: '10px', fontWeight: 700 }}>
              RUC {state.profile.ruc}
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={() => navigate('/')} style={{ background: '#1f2937', border: '1px solid #374151', color: '#fff', padding: '8px 16px', borderRadius: '10px', fontSize: '13.5px', fontWeight: 600, cursor: 'pointer' }}>
            Sitio público
          </button>
          <button onClick={() => { logout(); navigate('/empresas'); }} style={{ background: '#dc2626', border: 'none', color: '#fff', padding: '8px 16px', borderRadius: '10px', fontSize: '13.5px', fontWeight: 600, cursor: 'pointer' }}>
            Cerrar sesión
          </button>
        </div>
      </header>

      <main style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '32px' }}>
          {state.accounts.map((a) => (
            <div key={a.id} style={{ background: '#111827', border: '1px solid #1f2937', borderRadius: '18px', padding: '24px' }}>
              <div style={{ color: '#94a3b8', fontSize: '13px', fontWeight: 600 }}>{a.tipo}</div>
              <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '10px' }}>{a.numero}</div>
              <div style={{ fontSize: '26px', fontWeight: 800, color: '#fff' }}>{fmt(a.saldo, a.cur)}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px', alignItems: 'start' }}>
          <div style={{ background: '#111827', border: '1px solid #1f2937', borderRadius: '18px', padding: '24px' }}>
            <div style={{ fontWeight: 800, fontSize: '15px', marginBottom: '16px' }}>Movimientos recientes</div>
            {state.movements.length === 0 ? (
              <div style={{ color: '#64748b', fontSize: '13.5px' }}>Todavía no hay movimientos.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {state.movements.slice(0, 10).map((m) => (
                  <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #1f2937', paddingBottom: '10px' }}>
                    <div>
                      <div style={{ fontSize: '13.5px', fontWeight: 700 }}>{m.d}</div>
                      <div style={{ fontSize: '11.5px', color: '#64748b' }}>{fmtWhen(m.ts)} · {m.c}</div>
                    </div>
                    <div style={{ fontWeight: 800, color: m.m < 0 ? '#f87171' : '#4ade80' }}>{m.m < 0 ? '-' : '+'}{fmt(Math.abs(m.m), m.cur)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={handleTransfer} style={{ background: '#111827', border: '1px solid #1f2937', borderRadius: '18px', padding: '24px' }}>
            <div style={{ fontWeight: 800, fontSize: '15px', marginBottom: '16px' }}>Transferencia corporativa</div>
            <label style={{ fontSize: '12px', fontWeight: 700, color: '#94a3b8', display: 'block', marginBottom: '6px' }}>Cuenta de origen</label>
            <select
              value={tfAccount}
              onChange={(e) => setTfAccount(e.target.value)}
              style={{ width: '100%', background: 'rgba(255,255,255,0.06)', border: '1.5px solid rgba(255,255,255,0.12)', borderRadius: '10px', padding: '11px', color: '#fff', marginBottom: '14px' }}
            >
              {state.accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.tipo} — {fmt(a.saldo, a.cur)}</option>
              ))}
            </select>
            <label style={{ fontSize: '12px', fontWeight: 700, color: '#94a3b8', display: 'block', marginBottom: '6px' }}>Destinatario (CBU / alias)</label>
            <input
              value={tfTo}
              onChange={(e) => setTfTo(e.target.value)}
              placeholder="proveedor.py"
              style={{ width: '100%', background: 'rgba(255,255,255,0.06)', border: '1.5px solid rgba(255,255,255,0.12)', borderRadius: '10px', padding: '11px', color: '#fff', marginBottom: '14px' }}
              required
            />
            <label style={{ fontSize: '12px', fontWeight: 700, color: '#94a3b8', display: 'block', marginBottom: '6px' }}>Monto ({account?.cur ?? 'Gs'})</label>
            <input
              value={tfAmount}
              onChange={(e) => setTfAmount(e.target.value)}
              placeholder="0"
              style={{ width: '100%', background: 'rgba(255,255,255,0.06)', border: '1.5px solid rgba(255,255,255,0.12)', borderRadius: '10px', padding: '11px', color: '#fff', marginBottom: '14px' }}
              required
            />
            <label style={{ fontSize: '12px', fontWeight: 700, color: '#94a3b8', display: 'block', marginBottom: '6px' }}>Concepto</label>
            <input
              value={tfConcept}
              onChange={(e) => setTfConcept(e.target.value)}
              placeholder="Pago a proveedor"
              style={{ width: '100%', background: 'rgba(255,255,255,0.06)', border: '1.5px solid rgba(255,255,255,0.12)', borderRadius: '10px', padding: '11px', color: '#fff', marginBottom: '18px' }}
            />
            <button
              type="submit"
              disabled={submitting}
              style={{ width: '100%', background: '#3B82F6', border: 'none', color: '#fff', fontWeight: 700, fontSize: '14.5px', padding: '13px', borderRadius: '11px', cursor: submitting ? 'default' : 'pointer', opacity: submitting ? 0.7 : 1 }}
            >
              {submitting ? 'Procesando…' : 'Transferir'}
            </button>
          </form>
        </div>

        <div style={{ marginTop: '24px', padding: '18px 22px', background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.25)', borderRadius: '14px', fontSize: '13px', color: '#93c5fd' }}>
          Próximamente: usuarios múltiples con niveles de aprobación, pagos masivos por archivo y conciliación contable.
        </div>
      </main>

      {receipt && <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />}
    </div>
  );
}
