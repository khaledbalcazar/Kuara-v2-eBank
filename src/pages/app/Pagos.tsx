import { useState } from 'react';
import { useBank, type ReceiptData } from '../../context/BankContext';
import { servicios } from '../../data/mockData';
import { fmt } from '../../lib/format';
import { hashCode } from '../../lib/finance';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/ui/Modal';
import ReceiptModal from '../../components/ReceiptModal';

const inputStyle = {
  width: '100%',
  marginTop: '7px',
  padding: '13px 15px',
  border: '1.5px solid rgba(23,18,31,.14)',
  borderRadius: '12px',
  fontSize: '15px',
};

export default function Pagos() {
  const { state, payService, payVencimiento, tokenCode } = useBank();
  const { showToast } = useToast();
  const [service, setService] = useState<[string, string, string] | null>(null);
  const [nis, setNis] = useState('');
  const [deuda, setDeuda] = useState<number | null>(null);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [payToken, setPayToken] = useState('');
  const [paying, setPaying] = useState(false);
  const [payingVencimientoId, setPayingVencimientoId] = useState<string | null>(null);

  const openService = (s: [string, string, string]) => {
    if (s[1] === 'Más') {
      showToast('Pronto vas a poder ver el catálogo completo');
      return;
    }
    setService(s);
    setNis('');
    setDeuda(null);
    setPayToken('');
  };

  const consultar = () => {
    if (nis.trim().length < 4) {
      showToast('Ingresá un número de cliente válido (mín. 4 dígitos)', 'error');
      return;
    }
    // deuda determinística según servicio + nro de cliente, para que la demo sea consistente
    const monto = 50000 + (hashCode(service![1] + nis.trim()) % 5500) * 100;
    setDeuda(monto);
  };

  const pagar = async () => {
    if (!service || deuda === null) return;
    if (!state.autoToken && !payToken.trim()) {
      showToast('Ingresá tu Token de Seguridad de 6 dígitos para autorizar', 'error');
      return;
    }
    setPaying(true);
    const res = await payService({ icon: service[0], nombre: service[1], ref: nis.trim(), amount: deuda, token: state.autoToken ? undefined : payToken });
    setPaying(false);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    setService(null);
    setReceipt(res.receipt);
  };

  const pagarVencimiento = async (id: string) => {
    setPayingVencimientoId(id);
    const res = await payVencimiento(id, tokenCode);
    setPayingVencimientoId(null);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    setReceipt(res.receipt);
  };

  return (
    <div style={{ animation: 'kin .3s ease' }}>
      <div style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '22px', padding: '28px', marginBottom: '22px' }}>
        <h3 style={{ fontFamily: "'Sora'", fontSize: '20px', fontWeight: 800, margin: '0 0 6px' }}>Pagá tus servicios</h3>
        <p style={{ fontSize: '14.5px', color: '#6B6473', margin: '0 0 22px' }}>Elegí una empresa, consultá tu deuda y pagala al instante.</p>
        <div className="k-grid6" style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: '14px' }}>
          {servicios.map((s, i) => (
            <div
              key={i}
              onClick={() => openService(s)}
              style={{ background: '#FDF6F1', borderRadius: '16px', padding: '18px 10px', textAlign: 'center', cursor: 'pointer', transition: 'transform .15s' }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-3px)')}
              onMouseLeave={(e) => (e.currentTarget.style.transform = '')}
            >
              <div style={{ fontSize: '26px', marginBottom: '8px' }}>{s[0]}</div>
              <div style={{ fontWeight: 700, fontSize: '13.5px' }}>{s[1]}</div>
              <div style={{ fontSize: '11.5px', color: '#6B6473', marginTop: '2px' }}>{s[2]}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '22px', padding: '26px' }}>
        <div style={{ fontWeight: 700, fontSize: '16px', marginBottom: '16px' }}>Próximos vencimientos</div>
        {state.vencimientos.length === 0 && (
          <div style={{ textAlign: 'center', padding: '26px 0', color: '#6B6473', fontSize: '14.5px' }}>🎉 No tenés facturas pendientes. ¡Estás al día!</div>
        )}
        {state.vencimientos.map((v, i) => (
          <div key={v.id} style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 0', borderBottom: i < state.vencimientos.length - 1 ? '1px solid rgba(23,18,31,.06)' : 'none' }}>
            <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: '#FDF6F1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '17px' }}>
              {v.ic}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '14.5px' }}>{v.nombre}</div>
              <div style={{ fontSize: '13px', color: '#D64545' }}>{v.vence}</div>
            </div>
            <div style={{ fontWeight: 800, fontSize: '15px', marginRight: '12px' }}>{fmt(v.monto, 'Gs')}</div>
            <button
              onClick={() => pagarVencimiento(v.id)}
              disabled={payingVencimientoId === v.id}
              style={{ background: '#FF5A36', border: 'none', cursor: payingVencimientoId === v.id ? 'default' : 'pointer', opacity: payingVencimientoId === v.id ? 0.7 : 1, color: '#fff', fontWeight: 700, fontSize: '13px', padding: '9px 16px', borderRadius: '10px' }}
            >
              {payingVencimientoId === v.id ? '…' : 'Pagar'}
            </button>
          </div>
        ))}
      </div>

      {service && (
        <Modal onClose={() => setService(null)} width={440}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '18px' }}>
            <div style={{ width: '52px', height: '52px', borderRadius: '15px', background: '#FDF6F1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '25px' }}>
              {service[0]}
            </div>
            <div>
              <h3 style={{ fontFamily: "'Sora'", fontSize: '21px', fontWeight: 800, margin: 0 }}>{service[1]}</h3>
              <div style={{ fontSize: '13.5px', color: '#6B6473' }}>{service[2]}</div>
            </div>
          </div>
          <label style={{ fontSize: '13px', fontWeight: 700, color: '#3a3342' }}>Nro. de cliente / NIS</label>
          <input value={nis} onChange={(e) => setNis(e.target.value)} placeholder="Ej: 123456" inputMode="numeric" style={inputStyle} />
          {deuda === null ? (
            <button
              onClick={consultar}
              style={{ width: '100%', background: '#17121F', border: 'none', cursor: 'pointer', color: '#fff', fontWeight: 700, fontSize: '15px', padding: '14px', borderRadius: '12px', marginTop: '18px' }}
            >
              Consultar deuda
            </button>
          ) : (
            <>
              <div style={{ background: '#FDF6F1', borderRadius: '14px', padding: '18px', margin: '18px 0 14px', textAlign: 'center' }}>
                <div style={{ fontSize: '13px', color: '#6B6473' }}>Deuda pendiente — {service[1]}</div>
                <div style={{ fontFamily: "'Sora'", fontSize: '30px', fontWeight: 800 }}>{fmt(deuda, 'Gs')}</div>
                <div style={{ fontSize: '12.5px', color: '#6B6473', marginTop: '4px' }}>Cliente {nis.trim()} · Se debita de tu Caja de ahorro</div>
              </div>

              {/* Token Secure field for service payment */}
              <div 
                style={{ 
                  background: state.autoToken ? '#F0FDF4' : '#FFF5F2', 
                  border: state.autoToken ? '1.5px solid rgba(16,185,129,0.25)' : '1.5px solid rgba(255,90,54,0.15)', 
                  padding: '12px 14px', 
                  borderRadius: '12px', 
                  marginBottom: '16px',
                  transition: 'all 0.2s'
                }}
              >
                <label htmlFor="pay-token-input" style={{ display: 'block', fontSize: '12.5px', fontWeight: 800, color: state.autoToken ? '#10b981' : '#FF5A36', marginBottom: '6px', textAlign: 'center' }}>
                  {state.autoToken ? '⚡ Firma Rápida (Autorización Automática)' : '🔒 Token Seguro de Operación'}
                </label>
                <input
                  id="pay-token-input"
                  type="text"
                  maxLength={6}
                  placeholder={state.autoToken ? "AUTOMÁTICO" : "Ingresá los 6 dígitos del token"}
                  value={state.autoToken ? "AUTOMÁTICO" : payToken}
                  disabled={state.autoToken}
                  onChange={(e) => setPayToken(e.target.value.replace(/[^0-9]/g, ''))}
                  style={{
                    width: '100%',
                    background: state.autoToken ? '#E8F5E9' : '#fff',
                    border: state.autoToken ? '1.5px solid #10b981' : '1.5px solid rgba(255,90,54,0.3)',
                    borderRadius: '10px',
                    padding: '10px 14px',
                    fontSize: '14.5px',
                    textAlign: 'center',
                    fontWeight: 800,
                    color: state.autoToken ? '#0f5132' : '#17121F',
                    letterSpacing: state.autoToken ? '1px' : '3px',
                  }}
                  required={!state.autoToken}
                />
              </div>

              <button
                onClick={pagar}
                disabled={paying}
                style={{ width: '100%', background: '#FF5A36', border: 'none', cursor: paying ? 'default' : 'pointer', opacity: paying ? 0.7 : 1, color: '#fff', fontWeight: 700, fontSize: '15px', padding: '14px', borderRadius: '12px' }}
              >
                {paying ? 'Procesando…' : `Pagar ${fmt(deuda, 'Gs')}`}
              </button>
            </>
          )}
          <button
            onClick={() => setService(null)}
            style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', color: '#6B6473', fontWeight: 600, fontSize: '13.5px', padding: '12px', marginTop: '4px' }}
          >
            Cancelar
          </button>
        </Modal>
      )}
      {receipt && <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />}
    </div>
  );
}
