import { useState } from 'react';
import { useBank, type ReceiptData } from '../../context/BankContext';
import { fmt } from '../../lib/format';
import { cuotaFrancesa } from '../../lib/finance';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/ui/Modal';
import ReceiptModal from '../../components/ReceiptModal';

type LoanType = 'personal' | 'hipotecario' | 'prendario';

interface LoanProduct {
  id: LoanType;
  nombre: string;
  descripcion: string;
  tna: number;
  cft: number;
  maxMonto: number;
  minMonto: number;
  maxMeses: number;
  minMeses: number;
  stepMonto: number;
  stepMeses: number;
}

export default function Prestamos() {
  const { state, payLoanCuota, requestLoan, addAdminRequest } = useBank();
  const { showToast } = useToast();
  const [solicitarOpen, setSolicitarOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<LoanType>('personal');
  const [monto, setMonto] = useState(15000000);
  const [meses, setMeses] = useState(36);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [showAmortization, setShowAmortization] = useState(true);
  const [payingCuotaId, setPayingCuotaId] = useState<string | null>(null);
  const [submittingLoan, setSubmittingLoan] = useState(false);

  const pre = state.preAprobado;

  const products: Record<LoanType, LoanProduct> = {
    personal: {
      id: 'personal',
      nombre: 'Préstamo Personal Consumo',
      descripcion: 'Dinero disponible al instante con acreditación inmediata en tu Caja de ahorro para usar en lo que necesites.',
      tna: pre ? pre.tna : 24,
      cft: 27.4,
      maxMonto: pre ? pre.monto : 25000000,
      minMonto: 1000000,
      maxMeses: pre ? pre.maxCuotas : 48,
      minMeses: 6,
      stepMonto: 500000,
      stepMeses: 6,
    },
    hipotecario: {
      id: 'hipotecario',
      nombre: 'Préstamo Hipotecario Fusión',
      descripcion: 'Financiá hasta el 80% de tu nueva vivienda o refacción con tasas preferenciales por la fusión Kuara-Sudameris.',
      tna: 11,
      cft: 13.2,
      maxMonto: 180000000,
      minMonto: 20000000,
      maxMeses: 120,
      minMeses: 12,
      stepMonto: 5000000,
      stepMeses: 12,
    },
    prendario: {
      id: 'prendario',
      nombre: 'Préstamo Prendario 0km',
      descripcion: 'Tu próximo auto con financiación del 100% de la prenda a sola firma gracias a convenios directos con concesionarias.',
      tna: 16,
      cft: 18.9,
      maxMonto: 75000000,
      minMonto: 10000000,
      maxMeses: 60,
      minMeses: 12,
      stepMonto: 2000000,
      stepMeses: 12,
    },
  };

  const activeProduct = products[selectedProduct];

  // Adjust sliders to stay in bounds of the selected product
  const handleProductChange = (type: LoanType) => {
    setSelectedProduct(type);
    const prod = products[type];
    if (monto > prod.maxMonto) setMonto(prod.maxMonto);
    if (monto < prod.minMonto) setMonto(prod.minMonto);
    if (meses > prod.maxMeses) setMeses(prod.maxMeses);
    if (meses < prod.minMeses) setMeses(prod.minMeses);
  };

  const cuotaBase = cuotaFrancesa(monto, activeProduct.tna, meses);
  // Real-world dynamic calculations
  const promedioInteres = (monto * (activeProduct.tna / 100)) / 12;
  const ivaInteres = promedioInteres * 0.10; // 10% IVA on Paraguayan interests
  const seguroVida = monto * 0.0015; // 0.15% monthly balance insurance
  const cuotaTotalDefinitiva = cuotaBase + ivaInteres + seguroVida;

  // French Amortization schedule generator for first 6 months
  const amortizationSchedule = () => {
    const monthlyRate = (activeProduct.tna / 100) / 12;
    let balance = monto;
    const schedule = [];
    
    for (let i = 1; i <= Math.min(6, meses); i++) {
      const interest = balance * monthlyRate;
      const capital = cuotaBase - interest;
      const insurance = balance * 0.0015;
      const iva = interest * 0.10;
      const total = capital + interest + insurance + iva;
      balance = Math.max(0, balance - capital);

      schedule.push({
        num: i,
        capital,
        interest,
        insurance,
        iva,
        total,
        balance,
      });
    }
    return schedule;
  };

  const pagarCuota = async (id: string) => {
    setPayingCuotaId(id);
    const res = await payLoanCuota(id);
    setPayingCuotaId(null);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    setReceipt(res.receipt);
  };

  const solicitar = async () => {
    if (selectedProduct === 'personal') {
      setSubmittingLoan(true);
      const res = await requestLoan({ monto, meses });
      setSubmittingLoan(false);
      if (!res.ok) {
        showToast(res.error, 'error');
        return;
      }
      setSolicitarOpen(false);
      setReceipt(res.receipt);
      showToast('¡Préstamo desembolsado al instante! ⚡ El dinero ya está en tu Caja de ahorro.');
    } else {
      // Hipotecario / Prendario -> add request to Admin Requests
      addAdminRequest({
        tipo: 'Préstamo Manual',
        detalle: `Solicitud de ${activeProduct.nombre} por un monto de ${fmt(monto, 'Gs')} a devolver en ${meses} meses.`,
        monto,
        cuotas: meses,
      });
      setSolicitarOpen(false);
      showToast('📝 Solicitud enviada a análisis de riesgos. Se te notificará en breve.', 'success');
    }
  };

  return (
    <div style={{ animation: 'kin .3s ease', display: 'flex', flexDirection: 'column', gap: '26px' }}>
      
      {/* Visual Header Banner for Fusión Kuara-Sudameris */}
      <div style={{
        background: 'linear-gradient(135deg, var(--ink) 0%, #2e243d 100%)',
        borderRadius: '24px',
        padding: '30px',
        color: '#ffffff',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
        border: '1px solid rgba(255,255,255,0.06)'
      }}>
        <div style={{ position: 'relative', zIndex: 2 }}>
          <span style={{ 
            background: 'var(--coral)', 
            color: '#fff', 
            fontSize: '11px', 
            fontWeight: 800, 
            padding: '4px 10px', 
            borderRadius: '20px', 
            textTransform: 'uppercase', 
            letterSpacing: '1px' 
          }}>
            FUSIÓN ESTRATÉGICA KUARA-SUDAMERIS
          </span>
          <h2 style={{ fontFamily: "'Sora'", fontSize: '28px', fontWeight: 800, margin: '14px 0 8px' }}>
            Línea de Préstamos Extraordinarios
          </h2>
          <p style={{ fontSize: '14.5px', color: '#b9b3c2', maxWidth: '650px', margin: 0, lineHeight: 1.6 }}>
            Accedé a tasas históricas de fomento y plazos extendidos de amortización. Diseñados para potenciar tus metas comerciales, inmobiliarias y familiares con total transparencia.
          </p>
        </div>
        
        {/* Dynamic abstract background visual */}
        <div style={{
          position: 'absolute',
          right: '-50px',
          bottom: '-50px',
          width: '300px',
          height: '300px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,90,54,0.1) 0%, transparent 70%)',
          filter: 'blur(30px)'
        }} />
      </div>

      <div className="k-app2" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px' }}>
        
        {/* Left: Active Loans */}
        <div style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '22px', padding: '26px' }}>
          <div style={{ fontWeight: 800, fontSize: '17px', color: 'var(--ink)', marginBottom: '18px' }}>
            Mis créditos vigentes
          </div>
          {state.loans.length === 0 && (
            <div style={{ 
              textAlign: 'center', 
              padding: '40px 20px', 
              color: '#6B6473', 
              background: 'var(--bg)', 
              borderRadius: '16px',
              fontSize: '14.5px' 
            }}>
              🎉 No tenés préstamos activos en este momento. ¡Estás libre de deudas!
            </div>
          )}
          
          {state.loans.map((loan, li) => {
            const proxima = loan.cuotasPagadas + 1;
            const progreso = Math.round((loan.cuotasPagadas / loan.cuotasTotal) * 100);
            return (
              <div key={loan.id} style={{ marginBottom: li < state.loans.length - 1 ? '24px' : 0 }}>
                <div style={{ background: '#FDF6F1', border: '1.5px solid rgba(255,90,54,0.08)', borderRadius: '16px', padding: '22px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '14px' }}>
                    <div>
                      <div style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', color: 'var(--coral)', letterSpacing: '0.5px', marginBottom: '3px' }}>
                        {loan.nombre}
                      </div>
                      <div style={{ fontFamily: "'Sora'", fontSize: '26px', fontWeight: 800, color: 'var(--ink)' }}>
                        {fmt(loan.monto, 'Gs')}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '12px', color: '#6B6473' }}>Cuota Mensual</div>
                      <div style={{ fontWeight: 800, fontSize: '20px', color: 'var(--ink)' }}>{fmt(loan.cuota, 'Gs')}</div>
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', color: '#6B6473', marginBottom: '8px' }}>
                    <span>Cuota {proxima} de {loan.cuotasTotal}</span>
                    <span>TNA {loan.tna}% · Amortizado: {progreso}%</span>
                  </div>
                  <div style={{ height: '8px', background: 'rgba(23,18,31,.08)', borderRadius: '5px', overflow: 'hidden' }}>
                    <div style={{ width: progreso + '%', height: '100%', background: 'var(--coral)', borderRadius: '5px', transition: 'width .3s' }} />
                  </div>
                </div>
                <button
                  onClick={() => pagarCuota(loan.id)}
                  disabled={payingCuotaId === loan.id}
                  style={{
                    width: '100%',
                    background: 'var(--coral)',
                    border: 'none',
                    cursor: payingCuotaId === loan.id ? 'default' : 'pointer',
                    opacity: payingCuotaId === loan.id ? 0.7 : 1,
                    color: '#fff',
                    fontWeight: 800,
                    fontSize: '14px',
                    padding: '14px',
                    borderRadius: '12px',
                    marginTop: '12px',
                    boxShadow: '0 4px 10px rgba(255,90,54,0.12)',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'var(--coral-dark)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'var(--coral)'}
                >
                  {payingCuotaId === loan.id ? 'Procesando…' : `Pagar Cuota ${proxima} — ${fmt(loan.cuota, 'Gs')}`}
                </button>
              </div>
            );
          })}
        </div>

        {/* Right: Pre-Approved Panel & Simulation Access */}
        <div style={{ background: '#17121F', color: '#fff', borderRadius: '22px', padding: '26px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '20px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
              <span style={{ fontSize: '18px' }}>💎</span>
              <span style={{ fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', color: 'var(--coral)', letterSpacing: '1px' }}>
                Tu Calificación de Crédito
              </span>
            </div>
            
            {pre ? (
              <>
                <div style={{ fontSize: '14.5px', color: '#b9b3c2' }}>Línea de Consumo Pre-Aprobada:</div>
                <div style={{ fontFamily: "'Sora'", fontSize: '38px', fontWeight: 800, color: 'var(--coral)', margin: '8px 0 12px' }}>
                  {fmt(pre.monto, 'Gs')}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', background: 'rgba(255,255,255,0.04)', padding: '14px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ fontSize: '13px', display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#b9b3c2' }}>Tasa Preferencial:</span>
                    <strong style={{ color: '#fff' }}>TNA {pre.tna}%</strong>
                  </div>
                  <div style={{ fontSize: '13px', display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#b9b3c2' }}>Plazo Máximo:</span>
                    <strong style={{ color: '#fff' }}>{pre.maxCuotas} meses</strong>
                  </div>
                  <div style={{ fontSize: '13px', display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#b9b3c2' }}>Desembolso:</span>
                    <strong style={{ color: '#10b981' }}>Inmediato ⚡</strong>
                  </div>
                </div>
              </>
            ) : (
              <div style={{ padding: '14px', borderRadius: '12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#10b981', marginBottom: '6px' }}>✓ Préstamo desembolsado con éxito</div>
                <p style={{ fontSize: '13px', color: '#b9b3c2', margin: 0, lineHeight: 1.5 }}>
                  Tu línea de crédito pre-aprobada ha sido adjudicada. Podés ver y realizar el pago de las cuotas mensuales en el panel de control a la izquierda.
                </p>
              </div>
            )}
          </div>

          <button
            onClick={() => {
              setMonto(products.personal.maxMonto / 2);
              setMeses(24);
              setSolicitarOpen(true);
            }}
            style={{
              width: '100%',
              background: 'var(--coral)',
              border: 'none',
              cursor: 'pointer',
              color: '#fff',
              fontWeight: 800,
              fontSize: '15px',
              padding: '16px',
              borderRadius: '12px',
              boxShadow: '0 4px 14px rgba(255,90,54,0.2)',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'var(--coral-dark)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'var(--coral)'}
          >
            🧮 Simular y Solicitar Préstamo
          </button>
        </div>
      </div>

      {solicitarOpen && (
        <Modal onClose={() => setSolicitarOpen(false)} width={620}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            
            {/* Header and Brand */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--coral)', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                  Simulador de Crédito Kuara-Sudameris
                </span>
                <span style={{ fontSize: '11px', color: '#6B6473' }}>
                  Operación Auditada por BCP
                </span>
              </div>
              <h3 style={{ fontFamily: "'Sora'", fontSize: '24px', fontWeight: 800, margin: '6px 0 4px', color: 'var(--ink)' }}>
                Elegí tu Línea de Financiación
              </h3>
            </div>

            {/* Product Tabs */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', background: '#f1f5f9', padding: '4px', borderRadius: '12px' }}>
              {(Object.keys(products) as LoanType[]).map((type) => {
                const isSelected = selectedProduct === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => handleProductChange(type)}
                    style={{
                      background: isSelected ? '#ffffff' : 'transparent',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '10px 6px',
                      fontWeight: 800,
                      fontSize: '12.5px',
                      cursor: 'pointer',
                      color: isSelected ? 'var(--ink)' : 'var(--muted)',
                      boxShadow: isSelected ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
                      transition: 'all 0.2s'
                    }}
                  >
                    {type === 'personal' ? '💼 Personal' : type === 'hipotecario' ? '🏠 Hipotecario' : '🚗 Prendario'}
                  </button>
                );
              })}
            </div>

            {/* Product Description */}
            <div style={{ background: '#f8fafc', padding: '12px 16px', borderRadius: '10px', fontSize: '13px', color: '#6B6473', borderLeft: '3px solid var(--coral)' }}>
              {activeProduct.descripcion}
            </div>

            {/* Sliders Grid */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px', fontWeight: 700, color: 'var(--ink-soft)', marginBottom: '4px' }}>
                  <span>Monto Solicitado</span>
                  <span style={{ fontWeight: 900, color: 'var(--coral)', fontSize: '17px' }}>{fmt(monto, 'Gs')}</span>
                </div>
                <input
                  type="range"
                  min={activeProduct.minMonto}
                  max={activeProduct.maxMonto}
                  step={activeProduct.stepMonto}
                  value={monto}
                  onChange={(e) => setMonto(Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--coral)', height: '5px' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--muted)', marginTop: '3px' }}>
                  <span>Min: {fmt(activeProduct.minMonto, 'Gs')}</span>
                  <span>Max: {fmt(activeProduct.maxMonto, 'Gs')}</span>
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px', fontWeight: 700, color: 'var(--ink-soft)', marginBottom: '4px' }}>
                  <span>Plazo de Devolución</span>
                  <span style={{ fontWeight: 900, color: 'var(--ink)', fontSize: '17px' }}>{meses} meses</span>
                </div>
                <input
                  type="range"
                  min={activeProduct.minMeses}
                  max={activeProduct.maxMeses}
                  step={activeProduct.stepMeses}
                  value={meses}
                  onChange={(e) => setMeses(Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--coral)', height: '5px' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--muted)', marginTop: '3px' }}>
                  <span>Min: {activeProduct.minMeses} meses</span>
                  <span>Max: {activeProduct.maxMeses} meses</span>
                </div>
              </div>
            </div>

            {/* Realistic Financial Cost breakdown */}
            <div style={{
              background: '#FDF6F1',
              borderRadius: '14px',
              padding: '16px',
              border: '1.5px solid rgba(255,90,54,0.1)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid rgba(255,90,54,0.1)', paddingBottom: '12px', marginBottom: '12px' }}>
                <div>
                  <div style={{ fontSize: '12px', color: '#6B6473' }}>Cuota Mensual Definitiva (IVA + Seg. incl.)</div>
                  <div style={{ fontFamily: "'Sora'", fontSize: '28px', fontWeight: 800, color: 'var(--coral)' }}>
                    {fmt(Math.round(cuotaTotalDefinitiva), 'Gs')}
                  </div>
                </div>
                <div style={{ textAlign: 'right', fontSize: '12px', color: '#6B6473' }}>
                  <div>TNA Anual: <strong>{activeProduct.tna}%</strong></div>
                  <div>CFT Promedio: <strong>{activeProduct.cft}%</strong></div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12px', color: '#6B6473' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Cuota base amortización:</span>
                  <strong style={{ color: 'var(--ink)' }}>{fmt(Math.round(cuotaBase), 'Gs')}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Seguro de Vida Saldo (0.15%):</span>
                  <strong style={{ color: 'var(--ink)' }}>{fmt(Math.round(seguroVida), 'Gs')}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>IVA sobre intereses (10%):</span>
                  <strong style={{ color: 'var(--ink)' }}>{fmt(Math.round(ivaInteres), 'Gs')}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Gastos de constitución:</span>
                  <strong style={{ color: 'var(--green)' }}>Bonificado 🎉</strong>
                </div>
              </div>
            </div>

            {/* Collapsible Amortization schedule */}
            <div>
              <div 
                onClick={() => setShowAmortization(!showAmortization)}
                style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  background: '#f1f5f9', 
                  padding: '8px 12px', 
                  borderRadius: '8px', 
                  cursor: 'pointer',
                  fontSize: '12.5px',
                  fontWeight: 800,
                  color: 'var(--ink)'
                }}
              >
                <span>📋 Ver simulación de cronograma de cuotas (Primeras 6 cuotas)</span>
                <span>{showAmortization ? '▲ Ocultar' : '▼ Mostrar'}</span>
              </div>

              {showAmortization && (
                <div style={{ 
                  maxHeight: '180px', 
                  overflowY: 'auto', 
                  border: '1px solid var(--border)', 
                  borderRadius: '8px', 
                  marginTop: '8px'
                }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ background: '#f8fafc', borderBottom: '1px solid var(--border)', fontWeight: 800, color: 'var(--ink-soft)' }}>
                        <th style={{ padding: '8px' }}>Nº Cuota</th>
                        <th style={{ padding: '8px' }}>Amort. Capital</th>
                        <th style={{ padding: '8px' }}>Interés</th>
                        <th style={{ padding: '8px' }}>Impuestos + Seg.</th>
                        <th style={{ padding: '8px' }}>Cuota Total</th>
                        <th style={{ padding: '8px' }}>Saldo Deuda</th>
                      </tr>
                    </thead>
                    <tbody>
                      {amortizationSchedule().map((row) => (
                        <tr key={row.num} style={{ borderBottom: '1px solid var(--border)', color: 'var(--ink-soft)' }}>
                          <td style={{ padding: '8px', fontWeight: 800 }}>Cuota {row.num}</td>
                          <td style={{ padding: '8px' }}>{fmt(Math.round(row.capital), 'Gs')}</td>
                          <td style={{ padding: '8px' }}>{fmt(Math.round(row.interest), 'Gs')}</td>
                          <td style={{ padding: '8px' }}>{fmt(Math.round(row.insurance + row.iva), 'Gs')}</td>
                          <td style={{ padding: '8px', fontWeight: 800, color: 'var(--ink)' }}>{fmt(Math.round(row.total), 'Gs')}</td>
                          <td style={{ padding: '8px' }}>{fmt(Math.round(row.balance), 'Gs')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={() => setSolicitarOpen(false)}
                style={{
                  flex: 1,
                  background: '#f1f5f9',
                  border: 'none',
                  color: 'var(--ink)',
                  fontWeight: 800,
                  fontSize: '14.5px',
                  padding: '14px',
                  borderRadius: '12px',
                  cursor: 'pointer'
                }}
              >
                Cerrar
              </button>
              
              <button
                onClick={solicitar}
                disabled={submittingLoan}
                style={{
                  flex: 2,
                  background: 'var(--coral)',
                  border: 'none',
                  color: '#fff',
                  fontWeight: 800,
                  fontSize: '14.5px',
                  padding: '14px',
                  borderRadius: '12px',
                  cursor: submittingLoan ? 'default' : 'pointer',
                  opacity: submittingLoan ? 0.7 : 1,
                  boxShadow: '0 4px 14px rgba(255,90,54,0.15)'
                }}
              >
                {submittingLoan
                  ? 'Procesando…'
                  : selectedProduct === 'personal'
                    ? `Confirmar y Desembolsar ${fmt(monto, 'Gs')} ⚡`
                    : 'Enviar Carpeta a Análisis de Riesgos ➔'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {receipt && <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />}
    </div>
  );
}
