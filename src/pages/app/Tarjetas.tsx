import { useState, useEffect } from 'react';
import { useBank, type ReceiptData } from '../../context/BankContext';
import { fmt, fmtInputGs, fmtWhen, parseGs } from '../../lib/format';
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

export default function Tarjetas() {
  const { state, payCard, toggleFrozen, toggleExterior, createVirtualCard } = useBank();
  const { showToast } = useToast();
  const black = state.cards.find((c) => c.tipo === 'Crédito') ?? state.cards[0];

  const [payOpen, setPayOpen] = useState(false);
  const [payMode, setPayMode] = useState<'total' | 'minimo' | 'otro'>('total');
  const [payOther, setPayOther] = useState('');
  const [payFrom, setPayFrom] = useState(() => state.accounts.find((a) => a.cur === 'Gs')?.id ?? state.accounts[0]?.id ?? '');
  const [pinOpen, setPinOpen] = useState(false);
  const [pin1, setPin1] = useState('');
  const [pin2, setPin2] = useState('');
  const [consumosOpen, setConsumosOpen] = useState(false);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [paying, setPaying] = useState(false);
  const [creatingVirtual, setCreatingVirtual] = useState(false);

  // Dynamic CVV for Virtual Cards
  const [cvvCode, setCvvCode] = useState('492');
  const [cvvTimeLeft, setCvvTimeLeft] = useState(48);

  useEffect(() => {
    const interval = setInterval(() => {
      setCvvTimeLeft((prev) => {
        if (prev <= 1) {
          const nextCvv = Math.floor(100 + Math.random() * 900).toString();
          setCvvCode(nextCvv);
          return 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const minimo = Math.round(black.saldo * 0.1);
  const payAmount = payMode === 'total' ? black.saldo : payMode === 'minimo' ? minimo : parseGs(payOther);

  const handlePay = async () => {
    setPaying(true);
    const res = await payCard({ cardId: black.id, amount: payAmount, fromId: payFrom });
    setPaying(false);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    setPayOpen(false);
    setPayOther('');
    setReceipt(res.receipt);
  };

  const handlePin = () => {
    if (!/^\d{4}$/.test(pin1)) {
      showToast('El PIN debe tener 4 dígitos', 'error');
      return;
    }
    if (pin1 !== pin2) {
      showToast('Los PIN no coinciden', 'error');
      return;
    }
    setPinOpen(false);
    setPin1('');
    setPin2('');
    showToast('PIN actualizado correctamente');
  };

  const consumos = state.movements.filter((m) => m.m < 0).slice(0, 8);
  const usoLimite = black.limite ? Math.min(100, Math.round((black.saldo / black.limite) * 100)) : 0;

  return (
    <div style={{ animation: 'kin .3s ease' }}>
      <div className="k-app2" style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '24px' }}>
        <div>
          {state.cards.map((c) => (
            <div key={c.id} style={{ position: 'relative', maxWidth: '360px', marginBottom: '18px' }}>
              <div
                style={{
                  width: '100%',
                  height: '210px',
                  borderRadius: '20px',
                  background: c.bg,
                  color: '#fff',
                  padding: '26px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: '0 20px 44px rgba(23,18,31,.24)',
                  filter: c.frozen ? 'grayscale(.85) brightness(.75)' : 'none',
                  transition: 'filter .25s',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: "'Sora'", fontWeight: 800, fontSize: '18px' }}>Kuara</span>
                  <span style={{ fontSize: '12px', opacity: 0.85, fontWeight: 700 }}>{c.tipo}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ width: '44px', height: '32px', borderRadius: '7px', background: 'rgba(255,255,255,.35)' }} />
                  {c.tipo === 'Virtual' && (
                    <div style={{ 
                      background: 'rgba(0,0,0,0.3)', 
                      padding: '4px 10px', 
                      borderRadius: '8px', 
                      fontSize: '11px', 
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                      border: '1px solid rgba(255,255,255,0.1)'
                    }}>
                      <span style={{ opacity: 0.9 }}>CVV:</span>
                      <span style={{ fontFamily: 'monospace', letterSpacing: '1px', color: '#10b981', background: '#ffffff', padding: '1px 6px', borderRadius: '4px', fontSize: '12px', fontWeight: 900 }}>
                        {cvvCode}
                      </span>
                      <span style={{ fontSize: '9px', opacity: 0.8 }}>{cvvTimeLeft}s</span>
                    </div>
                  )}
                </div>
                <div>
                  <div style={{ fontSize: '17px', letterSpacing: '.14em' }}>•••• •••• •••• {c.last4}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontSize: '13px', opacity: 0.9 }}>
                    <span>{c.nombre}</span>
                    <span style={{ fontWeight: 800, fontStyle: 'italic' }}>{c.red}</span>
                  </div>
                </div>
              </div>
              {c.frozen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '14px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: '#fff',
                    color: '#17121F',
                    fontWeight: 800,
                    fontSize: '12px',
                    padding: '6px 14px',
                    borderRadius: '999px',
                    boxShadow: '0 6px 18px rgba(0,0,0,.25)',
                  }}
                >
                  ❄️ Congelada
                </div>
              )}
            </div>
          ))}
          <button
            onClick={async () => {
              setCreatingVirtual(true);
              try {
                const card = await createVirtualCard();
                showToast('Tarjeta virtual •••• ' + card.last4 + ' creada');
              } catch {
                // el error ya se mostró vía toast desde el contexto remoto
              } finally {
                setCreatingVirtual(false);
              }
            }}
            disabled={creatingVirtual}
            style={{
              width: '100%',
              maxWidth: '360px',
              background: 'none',
              border: '2px dashed rgba(23,18,31,.2)',
              cursor: creatingVirtual ? 'default' : 'pointer',
              opacity: creatingVirtual ? 0.6 : 1,
              color: '#6B6473',
              fontWeight: 700,
              fontSize: '14px',
              padding: '16px',
              borderRadius: '16px',
            }}
          >
            {creatingVirtual ? 'Creando…' : '+ Crear tarjeta virtual'}
          </button>
        </div>
        <div>
          <div style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '20px', padding: '26px', marginBottom: '18px' }}>
            <div style={{ fontWeight: 700, fontSize: '16px', marginBottom: '4px' }}>Kuara Black · Crédito</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', margin: '12px 0' }}>
              <div>
                <div style={{ fontSize: '13px', color: '#6B6473' }}>Saldo del período</div>
                <div style={{ fontFamily: "'Sora'", fontSize: '28px', fontWeight: 800 }}>{fmt(black.saldo, 'Gs')}</div>
              </div>
              <div style={{ textAlign: 'right', fontSize: '13px', color: '#6B6473' }}>
                Límite {fmt(black.limite ?? 0, 'Gs')}
                <br />
                Cierre {black.cierre}
              </div>
            </div>
            <div style={{ height: '8px', background: '#FDF6F1', borderRadius: '5px', overflow: 'hidden' }}>
              <div style={{ width: usoLimite + '%', height: '100%', background: '#FF5A36', transition: 'width .3s' }} />
            </div>
            <button
              onClick={() => (black.saldo > 0 ? setPayOpen(true) : showToast('No tenés saldo pendiente 🎉'))}
              style={{ width: '100%', background: '#FF5A36', border: 'none', cursor: 'pointer', color: '#fff', fontWeight: 700, fontSize: '14.5px', padding: '13px', borderRadius: '11px', marginTop: '18px' }}
            >
              Pagar tarjeta
            </button>
          </div>
          <div style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '20px', padding: '22px' }}>
            <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '12px' }}>Controles — Kuara Black</div>
            {[
              ['❄️', black.frozen ? 'Descongelar tarjeta' : 'Congelar tarjeta', () => toggleFrozen(black.id), black.frozen ? 'Congelada' : 'Activa'],
              ['🔢', 'Cambiar PIN', () => setPinOpen(true), ''],
              ['🌎', 'Compras en el exterior', () => toggleExterior(black.id), black.exterior ? 'Habilitadas' : 'Bloqueadas'],
              ['📊', 'Ver todos los consumos', () => setConsumosOpen(true), ''],
            ].map((o, i) => (
              <div
                key={i}
                onClick={o[2] as () => void}
                style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 0', borderBottom: i < 3 ? '1px solid rgba(23,18,31,.06)' : 'none', cursor: 'pointer', fontWeight: 600, fontSize: '14.5px' }}
              >
                <span style={{ fontSize: '17px' }}>{o[0] as string}</span>
                {o[1] as string}
                <span style={{ marginLeft: 'auto', color: '#6B6473', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {(o[3] as string) && (
                    <span
                      style={{
                        fontSize: '11.5px',
                        fontWeight: 700,
                        padding: '3px 10px',
                        borderRadius: '7px',
                        background: (o[3] === 'Congelada' || o[3] === 'Bloqueadas') ? 'rgba(214,69,69,.1)' : 'rgba(21,154,107,.1)',
                        color: (o[3] === 'Congelada' || o[3] === 'Bloqueadas') ? '#D64545' : '#159A6B',
                      }}
                    >
                      {o[3] as string}
                    </span>
                  )}
                  ›
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {payOpen && (
        <Modal onClose={() => setPayOpen(false)} width={440}>
          <h3 style={{ fontFamily: "'Sora'", fontSize: '22px', fontWeight: 800, margin: '0 0 18px' }}>Pagar Kuara Black</h3>
          {[
            ['total', 'Pago total', black.saldo],
            ['minimo', 'Pago mínimo (10%)', minimo],
          ].map(([mode, label, amount]) => (
            <div
              key={mode as string}
              onClick={() => setPayMode(mode as 'total' | 'minimo')}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '14px 16px',
                borderRadius: '12px',
                border: payMode === mode ? '2px solid #FF5A36' : '1.5px solid rgba(23,18,31,.12)',
                marginBottom: '10px',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '14.5px',
              }}
            >
              {label as string}
              <span style={{ fontWeight: 800 }}>{fmt(amount as number, 'Gs')}</span>
            </div>
          ))}
          <div
            onClick={() => setPayMode('otro')}
            style={{
              padding: '14px 16px',
              borderRadius: '12px',
              border: payMode === 'otro' ? '2px solid #FF5A36' : '1.5px solid rgba(23,18,31,.12)',
              marginBottom: '16px',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '14.5px',
            }}
          >
            Otro monto
            {payMode === 'otro' && (
              <input
                autoFocus
                value={payOther}
                onChange={(e) => setPayOther(fmtInputGs(e.target.value))}
                placeholder="0"
                inputMode="numeric"
                style={{ ...inputStyle, marginTop: '10px' }}
              />
            )}
          </div>
          <label style={{ fontSize: '13px', fontWeight: 700, color: '#3a3342' }}>Debitar de</label>
          <select value={payFrom} onChange={(e) => setPayFrom(e.target.value)} style={{ ...inputStyle, background: '#fff', marginBottom: '18px' }}>
            {state.accounts
              .filter((a) => a.cur === 'Gs')
              .map((a) => (
                <option key={a.id} value={a.id}>
                  {a.tipo} — {fmt(a.saldo, a.cur)}
                </option>
              ))}
          </select>
          <button
            onClick={handlePay}
            disabled={paying}
            style={{ width: '100%', background: '#FF5A36', border: 'none', cursor: paying ? 'default' : 'pointer', opacity: paying ? 0.7 : 1, color: '#fff', fontWeight: 700, fontSize: '15px', padding: '14px', borderRadius: '12px' }}
          >
            {paying ? 'Procesando…' : 'Pagar ' + (payAmount > 0 ? fmt(payAmount, 'Gs') : '')}
          </button>
        </Modal>
      )}

      {pinOpen && (
        <Modal onClose={() => setPinOpen(false)} width={400}>
          <h3 style={{ fontFamily: "'Sora'", fontSize: '22px', fontWeight: 800, margin: '0 0 6px' }}>Cambiar PIN</h3>
          <p style={{ fontSize: '14px', color: '#6B6473', margin: '0 0 18px' }}>Elegí un PIN de 4 dígitos para tu Kuara Black.</p>
          <label style={{ fontSize: '13px', fontWeight: 700, color: '#3a3342' }}>Nuevo PIN</label>
          <input value={pin1} onChange={(e) => setPin1(e.target.value.replace(/\D/g, '').slice(0, 4))} type="password" inputMode="numeric" placeholder="••••" style={{ ...inputStyle, marginBottom: '14px' }} />
          <label style={{ fontSize: '13px', fontWeight: 700, color: '#3a3342' }}>Repetir PIN</label>
          <input value={pin2} onChange={(e) => setPin2(e.target.value.replace(/\D/g, '').slice(0, 4))} type="password" inputMode="numeric" placeholder="••••" style={{ ...inputStyle, marginBottom: '20px' }} />
          <button
            onClick={handlePin}
            style={{ width: '100%', background: '#FF5A36', border: 'none', cursor: 'pointer', color: '#fff', fontWeight: 700, fontSize: '15px', padding: '14px', borderRadius: '12px' }}
          >
            Confirmar nuevo PIN
          </button>
        </Modal>
      )}

      {consumosOpen && (
        <Modal onClose={() => setConsumosOpen(false)} width={480}>
          <h3 style={{ fontFamily: "'Sora'", fontSize: '22px', fontWeight: 800, margin: '0 0 16px' }}>Consumos recientes</h3>
          {consumos.map((m, i) => (
            <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '11px 0', borderBottom: i < consumos.length - 1 ? '1px solid rgba(23,18,31,.06)' : 'none' }}>
              <div style={{ width: '38px', height: '38px', borderRadius: '11px', background: '#FDF6F1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px' }}>{m.ic}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '14px' }}>{m.d}</div>
                <div style={{ fontSize: '12.5px', color: '#6B6473' }}>{fmtWhen(m.ts)} · {m.c}</div>
              </div>
              <div style={{ fontWeight: 800, fontSize: '14px' }}>{fmt(m.m, m.cur)}</div>
            </div>
          ))}
        </Modal>
      )}

      {receipt && <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />}
    </div>
  );
}
