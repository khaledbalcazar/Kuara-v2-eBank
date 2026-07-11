import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBank, type ReceiptData } from '../../context/BankContext';
import { fmt, fmtDateTime, fmtMonth, fmtWhen, parseGs } from '../../lib/format';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/ui/Modal';
import ReceiptModal from '../../components/ReceiptModal';
import type { BankState } from '../../context/bankTypes';

function defaultGsAccountId(state: BankState): string {
  return state.accounts.find((a) => a.cur === 'Gs')?.id ?? state.accounts[0]?.id ?? '';
}

function defaultUsdAccountId(state: BankState): string {
  return state.accounts.find((a) => a.cur === 'USD')?.id ?? '';
}

export default function Cuentas() {
  const navigate = useNavigate();
  const { 
    state, 
    createPocket, 
    addMoneyToPocket, 
    withdrawMoneyFromPocket, 
    deletePocket, 
    exchangeCurrency 
  } = useBank();
  const { showToast } = useToast();
  
  const [selectedId, setSelectedId] = useState(() => state.accounts[0]?.id ?? '');
  const [monthIdx, setMonthIdx] = useState(0);

  // Modals / Receipts
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  
  // Cajitas form states
  const [pocketModalOpen, setPocketModalOpen] = useState(false);
  const [pocketName, setPocketName] = useState('');
  const [pocketGoal, setPocketGoal] = useState('');

  // Cajitas transfer states
  const [pocketOpOpen, setPocketOpOpen] = useState(false);
  const [activePocketId, setActivePocketId] = useState<string | null>(null);
  const [pocketOpType, setPocketOpType] = useState<'deposit' | 'withdraw'>('deposit');
  const [pocketAmount, setPocketAmount] = useState('');
  const [pocketSourceAccount, setPocketSourceAccount] = useState(() => defaultGsAccountId(state));
  const [pocketOpSubmitting, setPocketOpSubmitting] = useState(false);

  // Exchange states
  const [exchangeType, setExchangeType] = useState<'buy' | 'sell'>('buy'); // buy = buy USD with Gs, sell = sell USD for Gs
  const [exchangeAmount, setExchangeAmount] = useState('');
  const [exchangeFromAcc, setExchangeFromAcc] = useState(() => defaultGsAccountId(state));
  const [exchangeToken, setExchangeToken] = useState('');
  const [exchangeSubmitting, setExchangeSubmitting] = useState(false);

  const now = new Date();
  const months = [0, 1, 2].map((back) => {
    const d = new Date(now.getFullYear(), now.getMonth() - back, 1);
    return { year: d.getFullYear(), month: d.getMonth(), label: fmtMonth(d.getFullYear(), d.getMonth()) };
  });

  const selected = state.accounts.find((a) => a.id === selectedId) ?? state.accounts[0];

  const filteredMovements = useMemo(() => {
    const { year, month } = months[monthIdx];
    return state.movements.filter((m) => {
      const d = new Date(m.ts);
      return m.accountId === selected.id && d.getFullYear() === year && d.getMonth() === month;
    });
  }, [state.movements, selected.id, monthIdx]); // eslint-disable-line react-hooks/exhaustive-deps

  const downloadCsv = () => {
    const rows = [
      ['Fecha', 'Descripción', 'Categoría', 'Monto', 'Moneda'],
      ...filteredMovements.map((m) => [fmtDateTime(m.ts), m.d, m.c, String(m.m), m.cur]),
    ];
    const csv = '\uFEFF' + rows.map((r) => r.map((c) => '"' + c.replace(/"/g, '""') + '"').join(';')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'extracto-kuara-' + months[monthIdx].label.toLowerCase().replace(' ', '-') + '.csv';
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('Extracto descargado (' + filteredMovements.length + ' movimientos)');
  };

  // --- Cajitas actions ---
  const handleCreatePocket = (e: React.FormEvent) => {
    e.preventDefault();
    const goalNum = parseGs(pocketGoal);
    if (!pocketName.trim()) {
      showToast('Escribí un nombre para tu meta', 'error');
      return;
    }
    if (goalNum <= 0) {
      showToast('Ingresá una meta válida mayor a cero', 'error');
      return;
    }
    createPocket({ nombre: pocketName, montoMeta: goalNum });
    setPocketName('');
    setPocketGoal('');
    setPocketModalOpen(false);
    showToast('¡Meta de ahorro creada con éxito! 🎉');
  };

  const handlePocketOperation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePocketId) return;
    const amountNum = parseGs(pocketAmount);
    if (amountNum <= 0) {
      showToast('Ingresá un monto mayor a cero', 'error');
      return;
    }

    setPocketOpSubmitting(true);
    if (pocketOpType === 'deposit') {
      const res = await addMoneyToPocket(activePocketId, amountNum, pocketSourceAccount);
      setPocketOpSubmitting(false);
      if (!res.ok) {
        showToast(res.error, 'error');
        return;
      }
      setReceipt(res.receipt);
    } else {
      const res = await withdrawMoneyFromPocket(activePocketId, amountNum, pocketSourceAccount);
      setPocketOpSubmitting(false);
      if (!res.ok) {
        showToast(res.error, 'error');
        return;
      }
      setReceipt(res.receipt);
    }

    setPocketAmount('');
    setPocketOpOpen(false);
  };

  const openPocketOp = (id: string, type: 'deposit' | 'withdraw') => {
    setActivePocketId(id);
    setPocketOpType(type);
    setPocketSourceAccount(defaultGsAccountId(state));
    setPocketAmount('');
    setPocketOpOpen(true);
  };

  const handleDeletePocket = (id: string) => {
    if (confirm('¿Estás seguro que deseas eliminar esta meta de ahorro? Los fondos guardados se transferirán automáticamente a tu Caja de Ahorro.')) {
      deletePocket(id, defaultGsAccountId(state));
      showToast('Meta eliminada y saldo reintegrado.');
    }
  };

  // --- Exchange calculations ---
  const rates = { buy: 7500, sell: 7580 }; // Buy rate (Gs per USD to sell/buy)
  const calculatedEstimate = useMemo(() => {
    const amt = parseFloat(exchangeAmount.replace(/[^0-9.]/g, '')) || 0;
    if (exchangeType === 'buy') {
      // Gs to USD -> delivering Gs, receiving USD
      // rate is sell rate (bank sells USD to customer)
      const deliveringGs = amt;
      const receivingUsd = Math.round((deliveringGs / rates.sell) * 100) / 100;
      return { delivering: deliveringGs, receiving: receivingUsd, rate: rates.sell };
    } else {
      // USD to Gs -> delivering USD, receiving Gs
      // rate is buy rate (bank buys USD from customer)
      const deliveringUsd = amt;
      const receivingGs = Math.round(deliveringUsd * rates.buy);
      return { delivering: deliveringUsd, receiving: receivingGs, rate: rates.buy };
    }
  }, [exchangeAmount, exchangeType]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleExchange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!exchangeAmount || parseFloat(exchangeAmount) <= 0) {
      showToast('Ingresá un monto de cambio válido', 'error');
      return;
    }
    if (!state.autoToken && !exchangeToken.trim()) {
      showToast('Ingresá tu Token de Seguridad de 6 dígitos', 'error');
      return;
    }

    const { delivering, receiving, rate } = calculatedEstimate;
    const usdAccountId = state.accounts.find((a) => a.cur === 'USD')?.id ?? 'usd';
    const gsAccountId = state.accounts.find((a) => a.id === exchangeFromAcc)?.id ?? state.accounts.find((a) => a.cur === 'Gs')?.id ?? exchangeFromAcc;
    const fromId = exchangeType === 'buy' ? gsAccountId : usdAccountId;
    const toId = exchangeType === 'buy' ? usdAccountId : gsAccountId;

    setExchangeSubmitting(true);
    const res = await exchangeCurrency({
      fromId,
      toId,
      amountFrom: delivering,
      amountTo: receiving,
      rate,
      token: state.autoToken ? undefined : exchangeToken,
    });
    setExchangeSubmitting(false);

    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }

    setReceipt(res.receipt);
    setExchangeAmount('');
    setExchangeToken('');
    showToast('¡Divisas cambiadas con éxito!');
  };

  const activePocket = state.pockets.find((p) => p.id === activePocketId);

  return (
    <div style={{ animation: 'kin .3s ease', display: 'flex', flexDirection: 'column', gap: '26px' }}>
      
      {/* Account cards row */}
      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
        {state.accounts.map((a) => {
          const active = a.id === selected.id;
          return (
            <div
              key={a.id}
              onClick={() => setSelectedId(a.id)}
              style={{
                flex: '1 1 240px',
                background: a.cur === 'USD' ? 'linear-gradient(135deg,#159A6B,#1ec98a)' : 'linear-gradient(135deg,#FF5A36,#FF8A4C)',
                color: '#fff',
                borderRadius: '18px',
                padding: '22px',
                cursor: 'pointer',
                outline: active ? '3px solid #17121F' : 'none',
                outlineOffset: '2px',
                opacity: active ? 1 : 0.75,
                transition: 'all .25s ease',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: '13px', opacity: 0.85 }}>{a.tipo}</div>
                {active && <div style={{ fontSize: '11px', fontWeight: 800, background: 'rgba(255,255,255,.25)', padding: '3px 9px', borderRadius: '7px' }}>SELECCIONADA</div>}
              </div>
              <div style={{ fontFamily: "'Sora'", fontSize: '26px', fontWeight: 800, margin: '6px 0' }}>{fmt(a.saldo, a.cur)}</div>
              <div style={{ fontSize: '12.5px', opacity: 0.85 }}>{a.numero}</div>

              {/* Acciones Contextuales */}
              <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate('/app/transferencias');
                  }}
                  style={{
                    flex: 1,
                    background: 'rgba(255, 255, 255, 0.2)',
                    border: 'none',
                    color: '#fff',
                    borderRadius: '8px',
                    padding: '6px 4px',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'background 0.2s'
                  }}
                  onMouseEnter={(el) => el.currentTarget.style.background = 'rgba(255, 255, 255, 0.35)'}
                  onMouseLeave={(el) => el.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)'}
                >
                  ⇄ Transf.
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate('/app/pagos');
                  }}
                  style={{
                    flex: 1,
                    background: 'rgba(255, 255, 255, 0.2)',
                    border: 'none',
                    color: '#fff',
                    borderRadius: '8px',
                    padding: '6px 4px',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'background 0.2s'
                  }}
                  onMouseEnter={(el) => el.currentTarget.style.background = 'rgba(255, 255, 255, 0.35)'}
                  onMouseLeave={(el) => el.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)'}
                >
                  ⊞ Pagar
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedId(a.id);
                    setTimeout(() => downloadCsv(), 50);
                  }}
                  style={{
                    flex: 1,
                    background: 'rgba(255, 255, 255, 0.2)',
                    border: 'none',
                    color: '#fff',
                    borderRadius: '8px',
                    padding: '6px 4px',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'background 0.2s'
                  }}
                  onMouseEnter={(el) => el.currentTarget.style.background = 'rgba(255, 255, 255, 0.35)'}
                  onMouseLeave={(el) => el.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)'}
                >
                  📋 Extr.
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main movements container */}
      <div style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '22px', padding: '26px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ fontWeight: 700, fontSize: '18px' }}>Movimientos — {selected.tipo}</div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={downloadCsv}
              style={{ background: '#FDF6F1', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '13px', padding: '9px 15px', borderRadius: '10px' }}
            >
              ⬇ Descargar extracto
            </button>
            <select
              value={monthIdx}
              onChange={(e) => setMonthIdx(Number(e.target.value))}
              style={{ background: '#FDF6F1', border: 'none', cursor: 'pointer', borderRadius: '10px', padding: '9px 15px', fontWeight: 700, fontSize: '13px' }}
            >
              {months.map((m, i) => (
                <option key={i} value={i}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        {filteredMovements.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#6B6473', fontSize: '14.5px' }}>
            Sin movimientos en {months[monthIdx].label} para esta cuenta.
          </div>
        ) : (
          filteredMovements.map((m, i) => (
            <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 0', borderBottom: i < filteredMovements.length - 1 ? '1px solid rgba(23,18,31,.06)' : 'none' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: '#FDF6F1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '17px' }}>
                {m.ic}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '15px' }}>{m.d}</div>
                <div style={{ fontSize: '13px', color: '#6B6473' }}>{fmtWhen(m.ts)}</div>
              </div>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#6B6473', background: '#FDF6F1', padding: '4px 10px', borderRadius: '8px' }}>{m.c}</span>
              <div style={{ fontWeight: 800, fontSize: '15px', color: m.m > 0 ? '#159A6B' : '#17121F', minWidth: '130px', textAlign: 'right' }}>
                {m.m > 0 ? '+' : ''}
                {fmt(m.m, m.cur)}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Advanced Sections Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '26px' }}>
        
        {/* Bolsillos de Ahorro (Cajitas) */}
        <div style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '22px', padding: '26px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <div>
                <h3 style={{ fontFamily: "'Sora'", fontSize: '17px', fontWeight: 800, margin: 0 }}>Cajitas de Ahorro</h3>
                <p style={{ fontSize: '13px', color: '#6B6473', margin: '2px 0 0' }}>Establecé metas y separá tu dinero de forma segura</p>
              </div>
              <button
                onClick={() => setPocketModalOpen(true)}
                style={{
                  background: '#FF5A36',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '8px 14px',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(255,90,54,0.2)',
                }}
              >
                + Crear Cajita
              </button>
            </div>

            {state.pockets.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '32px 0', color: '#6B6473', fontSize: '14px' }}>
                No tenés metas de ahorro activas todavía. ¡Creá una para empezar a guardar!
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {state.pockets.map((p) => {
                  const pct = Math.min(100, Math.round((p.montoActual / p.montoMeta) * 100));
                  return (
                    <div
                      key={p.id}
                      style={{
                        background: '#FDF6F1',
                        borderRadius: '16px',
                        padding: '16px',
                        border: '1.5px dashed rgba(23,18,31,0.08)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <div>
                          <strong style={{ fontSize: '15px', color: '#17121F' }}>{p.nombre}</strong>
                          <div style={{ fontSize: '12px', color: '#6B6473', marginTop: '2px' }}>
                            Guardado: <strong>{fmt(p.montoActual, 'Gs')}</strong> de {fmt(p.montoMeta, 'Gs')}
                          </div>
                        </div>
                        <span style={{ fontSize: '13.5px', fontWeight: 800, color: '#FF5A36' }}>{pct}%</span>
                      </div>

                      {/* Progress Bar */}
                      <div style={{ width: '100%', height: '8px', background: 'rgba(23,18,31,0.05)', borderRadius: '99px', overflow: 'hidden', marginBottom: '14px' }}>
                        <div style={{ width: `${pct}%`, height: '100%', background: '#FF5A36', borderRadius: '99px', transition: 'width 0.4s ease' }} />
                      </div>

                      {/* Actions */}
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button
                          onClick={() => handleDeletePocket(p.id)}
                          title="Eliminar cajita y reintegrar todo"
                          style={{
                            background: 'rgba(220,38,38,0.1)',
                            color: '#dc2626',
                            border: 'none',
                            borderRadius: '8px',
                            padding: '6px 10px',
                            fontSize: '12px',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          ✕ Eliminar
                        </button>
                        <button
                          onClick={() => openPocketOp(p.id, 'withdraw')}
                          disabled={p.montoActual <= 0}
                          style={{
                            background: '#fff',
                            color: '#17121F',
                            border: '1px solid rgba(23,18,31,0.15)',
                            borderRadius: '8px',
                            padding: '6px 12px',
                            fontSize: '12.1px',
                            fontWeight: 700,
                            cursor: p.montoActual <= 0 ? 'not-allowed' : 'pointer',
                            opacity: p.montoActual <= 0 ? 0.5 : 1,
                          }}
                        >
                          Retirar
                        </button>
                        <button
                          onClick={() => openPocketOp(p.id, 'deposit')}
                          style={{
                            background: '#17121F',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '8px',
                            padding: '6px 12px',
                            fontSize: '12.1px',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          Ahorrar ₲
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Cambio de Divisas (Gs ⇄ USD) */}
        <div style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '22px', padding: '26px' }}>
          <h3 style={{ fontFamily: "'Sora'", fontSize: '17px', fontWeight: 800, margin: '0 0 4px 0' }}>Cambio de Divisas</h3>
          <p style={{ fontSize: '13px', color: '#6B6473', margin: '0 0 16px 0' }}>Cotizaciones preferenciales actualizadas al instante</p>

          {/* Rates banner */}
          <div style={{ display: 'flex', gap: '14px', marginBottom: '20px', background: '#FDF6F1', padding: '12px 16px', borderRadius: '14px' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '11px', color: '#6B6473', fontWeight: 600 }}>Compra de Dólares</div>
              <div style={{ fontFamily: "'Sora'", fontSize: '16px', fontWeight: 800, color: '#159A6B', marginTop: '2px' }}>₲ {rates.buy.toLocaleString('es-PY')}</div>
            </div>
            <div style={{ width: '1px', background: 'rgba(23,18,31,0.08)' }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '11px', color: '#6B6473', fontWeight: 600 }}>Venta de Dólares</div>
              <div style={{ fontFamily: "'Sora'", fontSize: '16px', fontWeight: 800, color: '#FF5A36', marginTop: '2px' }}>₲ {rates.sell.toLocaleString('es-PY')}</div>
            </div>
          </div>

          <form onSubmit={handleExchange} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Direction toggle */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', background: '#FDF6F1', padding: '4px', borderRadius: '10px' }}>
              <button
                type="button"
                onClick={() => {
                  setExchangeType('buy');
                  setExchangeFromAcc(defaultGsAccountId(state));
                  setExchangeAmount('');
                }}
                style={{
                  background: exchangeType === 'buy' ? '#fff' : 'transparent',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px',
                  fontWeight: 700,
                  fontSize: '12.5px',
                  cursor: 'pointer',
                  color: exchangeType === 'buy' ? '#17121F' : '#6B6473',
                  boxShadow: exchangeType === 'buy' ? '0 2px 6px rgba(0,0,0,0.05)' : 'none',
                }}
              >
                Comprar USD (Gs ➔ $)
              </button>
              <button
                type="button"
                onClick={() => {
                  setExchangeType('sell');
                  setExchangeFromAcc(defaultUsdAccountId(state));
                  setExchangeAmount('');
                }}
                style={{
                  background: exchangeType === 'sell' ? '#fff' : 'transparent',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px',
                  fontWeight: 700,
                  fontSize: '12.5px',
                  cursor: 'pointer',
                  color: exchangeType === 'sell' ? '#17121F' : '#6B6473',
                  boxShadow: exchangeType === 'sell' ? '0 2px 6px rgba(0,0,0,0.05)' : 'none',
                }}
              >
                Vender USD ($ ➔ Gs)
              </button>
            </div>

            {/* Inputs */}
            <div>
              <label htmlFor="exchange-input-amt" style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#17121F', marginBottom: '6px' }}>
                {exchangeType === 'buy' ? 'Monto a Entregar (₲)' : 'Monto a Entregar (USD $)'}
              </label>
              <input
                id="exchange-input-amt"
                type="text"
                placeholder={exchangeType === 'buy' ? '₲ 500.000' : '$ 100'}
                value={exchangeAmount}
                onChange={(e) => {
                  const cleaned = e.target.value.replace(/[^0-9.]/g, '');
                  setExchangeAmount(cleaned);
                }}
                style={{
                  width: '100%',
                  background: '#FDF6F1',
                  border: '1.5px solid rgba(23,18,31,0.08)',
                  borderRadius: '10px',
                  padding: '11px 14px',
                  fontSize: '14px',
                  fontWeight: 700,
                }}
                required
              />
            </div>

            {/* Account selection dynamic info */}
            <div style={{ background: 'rgba(23,18,31,0.02)', border: '1px solid rgba(23,18,31,0.05)', borderRadius: '10px', padding: '12px', fontSize: '13px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#6B6473' }}>Debita de:</span>
                <strong style={{ color: '#17121F' }}>
                  {exchangeType === 'buy' ? 'Caja de ahorro (Gs)' : 'Cuenta en dólares (USD)'}
                </strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#6B6473' }}>Monto estimado a recibir:</span>
                <strong style={{ color: '#159A6B', fontSize: '14.5px' }}>
                  {exchangeType === 'buy'
                    ? fmt(calculatedEstimate.receiving, 'USD')
                    : fmt(calculatedEstimate.receiving, 'Gs')}
                </strong>
              </div>
            </div>

            {/* Token Guard */}
            <div style={{ borderTop: '1px solid rgba(23,18,31,0.07)', paddingTop: '12px' }}>
              <label htmlFor="exchange-token" style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: state.autoToken ? '#10b981' : '#FF5A36', marginBottom: '6px' }}>
                {state.autoToken ? '⚡ Firma Rápida (Autorización Automática)' : '🔒 Token de Operación Rotativo'}
              </label>
              <input
                id="exchange-token"
                type="text"
                maxLength={6}
                placeholder={state.autoToken ? "AUTOMÁTICO" : "Ingresá el código de 6 dígitos"}
                value={state.autoToken ? "AUTOMÁTICO" : exchangeToken}
                disabled={state.autoToken}
                onChange={(e) => setExchangeToken(e.target.value.replace(/[^0-9]/g, ''))}
                style={{
                  width: '100%',
                  background: state.autoToken ? '#E8F5E9' : '#FFF5F2',
                  border: state.autoToken ? '1.5px solid #10b981' : '1.5px solid rgba(255,90,54,0.25)',
                  borderRadius: '10px',
                  padding: '11px 14px',
                  fontSize: '14px',
                  textAlign: 'center',
                  fontWeight: 800,
                  color: state.autoToken ? '#0f5132' : '#17121F',
                  letterSpacing: state.autoToken ? '1px' : '3px',
                }}
                required={!state.autoToken}
              />
              <span style={{ display: 'block', fontSize: '11px', color: state.autoToken ? '#155724' : '#6B6473', marginTop: '4px', textAlign: 'center' }}>
                {state.autoToken 
                  ? '✓ El token se autocompleta y autoriza al instante.' 
                  : 'Usá el token rotativo visible en la barra superior para autorizar'}
              </span>
            </div>

            <button
              type="submit"
              disabled={exchangeSubmitting}
              style={{
                background: '#17121F',
                color: '#fff',
                border: 'none',
                borderRadius: '11px',
                padding: '12px',
                fontSize: '14px',
                fontWeight: 700,
                cursor: exchangeSubmitting ? 'default' : 'pointer',
                opacity: exchangeSubmitting ? 0.7 : 1,
                textAlign: 'center',
                boxShadow: '0 4px 12px rgba(23,18,31,0.15)',
              }}
            >
              {exchangeSubmitting ? 'Procesando…' : 'Realizar Cambio de Divisas'}
            </button>
          </form>
        </div>

      </div>

      {/* MODALS */}

      {/* Create Pocket Modal */}
      {pocketModalOpen && (
        <Modal onClose={() => setPocketModalOpen(false)}>
          <form onSubmit={handleCreatePocket} style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '6px 0' }}>
            <h3 style={{ fontFamily: "'Sora'", fontSize: '18px', fontWeight: 800, margin: '0 0 4px 0', color: '#17121F' }}>
              Crear nueva Cajita de Ahorro
            </h3>
            <p style={{ fontSize: '13.5px', color: '#6B6473', margin: '0 0 4px' }}>
              Separar fondos te ayuda a ahorrar para metas específicas como viajes, compras o imprevistos de forma automática.
            </p>
            <div>
              <label htmlFor="pocket-modal-name" style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#17121F', marginBottom: '6px' }}>
                Nombre de la Meta / Sueño
              </label>
              <input
                id="pocket-modal-name"
                type="text"
                placeholder="Ej: Viaje a Encarnación, Notebook Nueva"
                value={pocketName}
                onChange={(e) => setPocketName(e.target.value)}
                style={{
                  width: '100%',
                  background: '#FDF6F1',
                  border: '1.5px solid rgba(23,18,31,0.08)',
                  borderRadius: '10px',
                  padding: '11px 14px',
                  fontSize: '14px',
                }}
                required
              />
            </div>
            <div>
              <label htmlFor="pocket-modal-goal" style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#17121F', marginBottom: '6px' }}>
                Monto Objetivo (₲ Guaraníes)
              </label>
              <input
                id="pocket-modal-goal"
                type="text"
                placeholder="Ej: 5.000.000"
                value={pocketGoal}
                onChange={(e) => setPocketGoal(fmtInputGs(e.target.value))}
                style={{
                  width: '100%',
                  background: '#FDF6F1',
                  border: '1.5px solid rgba(23,18,31,0.08)',
                  borderRadius: '10px',
                  padding: '11px 14px',
                  fontSize: '14px',
                }}
                required
              />
            </div>
            <button
              type="submit"
              style={{
                background: '#FF5A36',
                color: '#fff',
                border: 'none',
                borderRadius: '11px',
                padding: '12px',
                fontWeight: 700,
                fontSize: '14px',
                cursor: 'pointer',
                marginTop: '10px',
              }}
            >
              Crear Cajita
            </button>
          </form>
        </Modal>
      )}

      {/* Pocket Save/Withdraw Operation Modal */}
      {pocketOpOpen && activePocketId && (
        <Modal onClose={() => setPocketOpOpen(false)}>
          <form onSubmit={handlePocketOperation} style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '6px 0' }}>
            <h3 style={{ fontFamily: "'Sora'", fontSize: '18px', fontWeight: 800, margin: '0 0 4px 0', color: '#17121F' }}>
              {pocketOpType === 'deposit' ? `Ahorrar en "${activePocket?.nombre}"` : `Retirar de "${activePocket?.nombre}"`}
            </h3>
            <p style={{ fontSize: '13.5px', color: '#6B6473', margin: '0 0 4px' }}>
              {pocketOpType === 'deposit' 
                ? 'Elegí la cuenta origen de donde debitar los fondos para tu cajita de ahorro.'
                : 'Elegí la cuenta destino para re-acreditar los ahorros de tu cajita.'}
            </p>
            <div>
              <label htmlFor="pocket-op-select-acc" style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#17121F', marginBottom: '6px' }}>
                Cuenta vinculada
              </label>
              <select
                id="pocket-op-select-acc"
                value={pocketSourceAccount}
                onChange={(e) => setPocketSourceAccount(e.target.value)}
                style={{
                  width: '100%',
                  background: '#FDF6F1',
                  border: '1.5px solid rgba(23,18,31,0.08)',
                  borderRadius: '10px',
                  padding: '11px 14px',
                  fontSize: '14px',
                  fontWeight: 700,
                }}
              >
                {state.accounts.filter(a => a.cur === 'Gs').map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.tipo} ({fmt(a.saldo, 'Gs')})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="pocket-op-amt" style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#17121F', marginBottom: '6px' }}>
                Monto a operar (₲ Guaraníes)
              </label>
              <input
                id="pocket-op-amt"
                type="text"
                placeholder="Ej: 500.000"
                value={pocketAmount}
                onChange={(e) => setPocketAmount(fmtInputGs(e.target.value))}
                style={{
                  width: '100%',
                  background: '#FDF6F1',
                  border: '1.5px solid rgba(23,18,31,0.08)',
                  borderRadius: '10px',
                  padding: '11px 14px',
                  fontSize: '14px',
                }}
                required
              />
            </div>
            <button
              type="submit"
              disabled={pocketOpSubmitting}
              style={{
                background: '#17121F',
                color: '#fff',
                border: 'none',
                borderRadius: '11px',
                padding: '12px',
                fontWeight: 700,
                fontSize: '14px',
                cursor: pocketOpSubmitting ? 'default' : 'pointer',
                opacity: pocketOpSubmitting ? 0.7 : 1,
                marginTop: '10px',
              }}
            >
              {pocketOpSubmitting ? 'Procesando…' : pocketOpType === 'deposit' ? 'Confirmar Ahorro' : 'Confirmar Retiro'}
            </button>
          </form>
        </Modal>
      )}

      {/* Successful Transaction Receipt Modal */}
      {receipt && <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />}
    </div>
  );
}

// Helpers locales para formatear inputs de guaraníes de forma legible
function fmtInputGs(val: string): string {
  const num = val.replace(/[^0-9]/g, '');
  if (!num) return '';
  return Number(num).toLocaleString('es-PY');
}
