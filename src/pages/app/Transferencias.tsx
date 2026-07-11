import { useState } from 'react';
import { useBank, type ReceiptData } from '../../context/BankContext';
import { contactosFrecuentes } from '../../data/mockData';
import { fmt, fmtInputGs, fmtWhen, parseGs, parseUsd } from '../../lib/format';
import { useToast } from '../../context/ToastContext';
import ReceiptModal from '../../components/ReceiptModal';

const inputStyle = {
  width: '100%',
  margin: '7px 0 18px',
  padding: '13px 15px',
  border: '1.5px solid rgba(23,18,31,.14)',
  borderRadius: '12px',
  fontSize: '15px',
};

export default function Transferencias() {
  const { 
    state, 
    transfer, 
    scheduleTransfer, 
    cancelScheduledTransfer 
  } = useBank();
  
  const { showToast } = useToast();
  
  const [tfAccount, setTfAccount] = useState(() => state.accounts[0]?.id ?? '');
  const [tfTo, setTfTo] = useState('');
  const [tfAmount, setTfAmount] = useState('');
  const [tfConcept, setTfConcept] = useState('');
  
  // New States V3
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduledDate, setScheduledDate] = useState('');
  const [tfToken, setTfToken] = useState('');

  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const account = state.accounts.find((a) => a.id === tfAccount) ?? state.accounts[0];
  const isUsd = account?.cur === 'USD';
  const amountNum = isUsd ? parseUsd(tfAmount) : parseGs(tfAmount);

  const handleTransferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (amountNum <= 0) {
      showToast('Ingresá un monto de transferencia válido', 'error');
      return;
    }

    if (isScheduled) {
      // Programar transferencia futura
      if (!scheduledDate) {
        showToast('Elegí una fecha futura para programar la transferencia', 'error');
        return;
      }
      setSubmitting(true);
      const res = await scheduleTransfer({
        fromId: tfAccount,
        to: tfTo,
        amount: amountNum,
        concept: tfConcept,
        fechaProgramada: scheduledDate,
      });
      setSubmitting(false);

      if (!res.ok) {
        showToast(res.error, 'error');
        return;
      }

      setTfTo('');
      setTfAmount('');
      setTfConcept('');
      setScheduledDate('');
      setIsScheduled(false);
      showToast('¡Transferencia programada correctamente! 📅');
    } else {
      // Transferencia inmediata (exige token rotativo)
      if (!state.autoToken && !tfToken.trim()) {
        showToast('Ingresá tu Token de Seguridad de 6 dígitos para autorizar', 'error');
        return;
      }

      setSubmitting(true);
      const res = await transfer({
        fromId: tfAccount,
        to: tfTo,
        amount: amountNum,
        concept: tfConcept,
        token: state.autoToken ? undefined : tfToken,
      });
      setSubmitting(false);

      if (!res.ok) {
        showToast(res.error, 'error');
        return;
      }

      setReceipt(res.receipt);
      setTfTo('');
      setTfAmount('');
      setTfConcept('');
      setTfToken('');
      showToast('¡Transferencia enviada con éxito! ⚡');
    }
  };

  const handleCancelScheduled = (id: string) => {
    if (confirm('¿Deseás cancelar esta transferencia programada?')) {
      cancelScheduledTransfer(id);
      showToast('Transferencia programada cancelada');
    }
  };

  const recientes = state.movements.filter((m) => m.c === 'Transferencia').slice(0, 4);

  return (
    <div style={{ animation: 'kin .3s ease', display: 'flex', flexDirection: 'column', gap: '26px' }}>
      
      {/* Upper Layout */}
      <div className="k-app2" style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: '22px' }}>
        
        {/* Main form card */}
        <div style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '22px', padding: '30px' }}>
          <h3 style={{ fontFamily: "'Sora'", fontSize: '22px', fontWeight: 800, margin: '0 0 18px' }}>Nueva transferencia</h3>
          
          <form onSubmit={handleTransferSubmit}>
            {/* Instant vs Scheduled selector */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', background: '#FDF6F1', padding: '4px', borderRadius: '10px', marginBottom: '20px' }}>
              <button
                type="button"
                onClick={() => setIsScheduled(false)}
                style={{
                  background: !isScheduled ? '#fff' : 'transparent',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '9px',
                  fontWeight: 700,
                  fontSize: '12.5px',
                  cursor: 'pointer',
                  color: !isScheduled ? '#17121F' : '#6B6473',
                  boxShadow: !isScheduled ? '0 2px 6px rgba(0,0,0,0.05)' : 'none',
                }}
              >
                Inmediata (SIPAP)
              </button>
              <button
                type="button"
                onClick={() => setIsScheduled(true)}
                style={{
                  background: isScheduled ? '#fff' : 'transparent',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '9px',
                  fontWeight: 700,
                  fontSize: '12.5px',
                  cursor: 'pointer',
                  color: isScheduled ? '#17121F' : '#6B6473',
                  boxShadow: isScheduled ? '0 2px 6px rgba(0,0,0,0.05)' : 'none',
                }}
              >
                Programar fecha 📅
              </button>
            </div>

            <label htmlFor="tf-from" style={{ fontSize: '13px', fontWeight: 700, color: '#3a3342' }}>Desde cuenta de origen</label>
            <select id="tf-from" value={tfAccount} onChange={(e) => setTfAccount(e.target.value)} style={{ ...inputStyle, background: '#fff' }}>
              {state.accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.tipo} — {fmt(a.saldo, a.cur)}
                </option>
              ))}
            </select>

            <label htmlFor="tf-dest" style={{ fontSize: '13px', fontWeight: 700, color: '#3a3342' }}>CBU / alias / mail del destinatario</label>
            <input id="tf-dest" value={tfTo} onChange={(e) => setTfTo(e.target.value)} placeholder="juan.perez / ES 0021..." style={inputStyle} required />

            <label htmlFor="tf-amt" style={{ fontSize: '13px', fontWeight: 700, color: '#3a3342' }}>Monto ({isUsd ? 'US$' : '₲'})</label>
            <input
              id="tf-amt"
              value={tfAmount}
              onChange={(e) => setTfAmount(isUsd ? e.target.value : fmtInputGs(e.target.value))}
              placeholder="0"
              inputMode={isUsd ? 'decimal' : 'numeric'}
              style={{ ...inputStyle, margin: '7px 0 6px' }}
              required
            />
            <div style={{ fontSize: '12.5px', color: amountNum > account.saldo ? '#D64545' : '#6B6473', marginBottom: '14px' }}>
              Disponible: {fmt(account.saldo, account.cur)}
              {amountNum > account.saldo ? ' — saldo insuficiente' : ''}
            </div>

            <label htmlFor="tf-concept" style={{ fontSize: '13px', fontWeight: 700, color: '#3a3342' }}>Concepto de transferencia</label>
            <input id="tf-concept" value={tfConcept} onChange={(e) => setTfConcept(e.target.value)} placeholder="Alquiler, cuotas, expensas..." style={{ ...inputStyle, margin: '7px 0 20px' }} />

            {/* Dynamic scheduled options */}
            {isScheduled ? (
              <div style={{ background: '#FDF6F1', border: '1.5px dashed rgba(23,18,31,0.08)', padding: '16px', borderRadius: '12px', marginBottom: '22px' }}>
                <label htmlFor="tf-date" style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#17121F', marginBottom: '6px' }}>
                  Fecha futura de ejecución
                </label>
                <input
                  id="tf-date"
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  min={new Date(Date.now() + 86400000).toISOString().split('T')[0]}
                  style={{
                    width: '100%',
                    background: '#fff',
                    border: '1px solid rgba(23,18,31,0.12)',
                    borderRadius: '8px',
                    padding: '10px 14px',
                    fontSize: '14px',
                    fontWeight: 700,
                  }}
                  required={isScheduled}
                />
                <span style={{ display: 'block', fontSize: '11px', color: '#6B6473', marginTop: '6px' }}>
                  Los fondos deben estar disponibles en tu cuenta para las 08:00 AM del día programado. No exige token al momento de programar.
                </span>
              </div>
            ) : (
              /* Token Secure field for instant transfers */
              <div 
                style={{ 
                  background: state.autoToken ? '#F0FDF4' : '#FFF5F2', 
                  border: state.autoToken ? '1.5px solid rgba(16,185,129,0.25)' : '1.5px solid rgba(255,90,54,0.15)', 
                  padding: '16px', 
                  borderRadius: '12px', 
                  marginBottom: '22px',
                  transition: 'all 0.2s'
                }}
              >
                <label htmlFor="tf-token" style={{ display: 'block', fontSize: '13px', fontWeight: 800, color: state.autoToken ? '#10b981' : '#FF5A36', marginBottom: '6px' }}>
                  {state.autoToken ? '⚡ Firma Rápida (Autorización Automática)' : '🔒 Token Seguro Rotativo Autorizador'}
                </label>
                <input
                  id="tf-token"
                  type="text"
                  maxLength={6}
                  placeholder={state.autoToken ? "AUTOMÁTICO" : "Ingresá los 6 dígitos vigentes"}
                  value={state.autoToken ? "AUTOMÁTICO" : tfToken}
                  disabled={state.autoToken}
                  onChange={(e) => setTfToken(e.target.value.replace(/[^0-9]/g, ''))}
                  style={{
                    width: '100%',
                    background: state.autoToken ? '#E8F5E9' : '#fff',
                    border: state.autoToken ? '1.5px solid #10b981' : '1.5px solid rgba(255,90,54,0.3)',
                    borderRadius: '10px',
                    padding: '11px 14px',
                    fontSize: '15px',
                    textAlign: 'center',
                    fontWeight: 800,
                    color: state.autoToken ? '#0f5132' : '#17121F',
                    letterSpacing: state.autoToken ? '1px' : '4px',
                  }}
                  required={!isScheduled && !state.autoToken}
                />
                <span style={{ display: 'block', fontSize: '11px', color: state.autoToken ? '#155724' : '#6B6473', marginTop: '6px', textAlign: 'center' }}>
                  {state.autoToken 
                    ? '✓ El token se autocompleta y autoriza al instante.' 
                    : 'Hacé clic sobre el token digital rotativo arriba en tu pantalla para copiarlo automáticamente.'}
                </span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              style={{ width: '100%', background: '#FF5A36', border: 'none', cursor: submitting ? 'default' : 'pointer', opacity: submitting ? 0.7 : 1, color: '#fff', fontWeight: 700, fontSize: '16px', padding: '15px', borderRadius: '13px', boxShadow: '0 4px 14px rgba(255,90,54,0.25)' }}
            >
              {submitting
                ? 'Procesando…'
                : isScheduled
                  ? 'Programar Transferencia Futura'
                  : `Transferir ${amountNum > 0 ? fmt(amountNum, account.cur) : 'ahora'}`}
            </button>
          </form>
          <div style={{ textAlign: 'center', fontSize: '13px', color: '#6B6473', marginTop: '14px' }}>⚡ Inmediata por SIPAP · Sin comisión bancaria</div>
        </div>

        {/* Sidebar widgets */}
        <div>
          <div style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '22px', padding: '24px', marginBottom: '22px' }}>
            <div style={{ fontWeight: 700, fontSize: '16px', marginBottom: '16px' }}>Contactos frecuentes</div>
            {contactosFrecuentes.map((c, i) => (
              <div
                key={i}
                onClick={() => {
                  setTfTo(c[2]);
                  showToast('Destinatario: ' + c[1]);
                }}
                style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 0', borderBottom: i < 3 ? '1px solid rgba(23,18,31,.06)' : 'none', cursor: 'pointer' }}
              >
                <div
                  style={{ width: '40px', height: '40px', borderRadius: '12px', background: '#FDF6F1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '14px' }}
                >
                  {c[0]}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '14px' }}>{c[1]}</div>
                  <div style={{ fontSize: '12.5px', color: '#6B6473' }}>@{c[2]}</div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '22px', padding: '24px' }}>
            <div style={{ fontWeight: 700, fontSize: '16px', marginBottom: '12px' }}>Últimas transferencias</div>
            {recientes.length === 0 && <div style={{ fontSize: '13.5px', color: '#6B6473' }}>Todavía no hiciste transferencias.</div>}
            {recientes.map((m, i) => (
              <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 0', borderBottom: i < recientes.length - 1 ? '1px solid rgba(23,18,31,.06)' : 'none' }}>
                <span style={{ fontSize: '15px' }}>⇄</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '13.5px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.d}</div>
                  <div style={{ fontSize: '12px', color: '#6B6473' }}>{fmtWhen(m.ts)}</div>
                </div>
                <div style={{ fontWeight: 800, fontSize: '13.5px' }}>{fmt(m.m, m.cur)}</div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Scheduled queue section */}
      <div style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '22px', padding: '26px' }}>
        <h3 style={{ fontFamily: "'Sora'", fontSize: '17px', fontWeight: 800, margin: '0 0 4px 0' }}>Transferencias Programadas</h3>
        <p style={{ fontSize: '13px', color: '#6B6473', margin: '0 0 16px 0' }}>Cronograma de pagos que se ejecutarán automáticamente en las fechas indicadas</p>
        
        {state.scheduledTransfers.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '30px 0', color: '#6B6473', fontSize: '14px' }}>
            No tenés transferencias programadas vigentes.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {state.scheduledTransfers.map((st) => (
              <div
                key={st.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: '#FDF6F1',
                  borderRadius: '14px',
                  padding: '16px 20px',
                  border: '1px solid rgba(23,18,31,0.06)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '15px', color: '#17121F' }}>
                    Para: {st.to}
                  </div>
                  <div style={{ fontSize: '12.5px', color: '#6B6473', marginTop: '3px' }}>
                    Fecha programada: <strong>{st.fechaProgramada}</strong> · Concepto: {st.concept}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <span style={{ fontFamily: "'Sora'", fontWeight: 800, fontSize: '15.5px', color: '#17121F' }}>
                    {fmt(st.amount, 'Gs')}
                  </span>
                  <button
                    onClick={() => handleCancelScheduled(st.id)}
                    style={{
                      background: 'rgba(220,38,38,0.1)',
                      color: '#dc2626',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '8px 12px',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    ✕ Cancelar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {receipt && <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />}
    </div>
  );
}
