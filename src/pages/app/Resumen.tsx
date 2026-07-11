import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBank, type ReceiptData } from '../../context/BankContext';
import { fmt, fmtWhen } from '../../lib/format';
import { useToast } from '../../context/ToastContext';
import ReceiptModal from '../../components/ReceiptModal';

export default function Resumen() {
  const navigate = useNavigate();
  const { state, tokenCode, tokenTimeLeft, toggleAutoToken, payVencimiento, exchangeCurrency, unifySudamerisAccount } = useBank();
  const { showToast } = useToast();
  
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [hideBalances, setHideBalances] = useState(false);

  // States for unification wizard
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [unificationOpen, setUnificationOpen] = useState(false);
  const [sudamerisAccNum, setSudamerisAccNum] = useState('');
  const [isUnifying, setIsUnifying] = useState(false);

  // States for sidebar currency exchange
  const [sidebarExchangeType, setSidebarExchangeType] = useState<'buy' | 'sell'>('buy');
  const [sidebarExchangeAmount, setSidebarExchangeAmount] = useState('');
  const [sidebarExchangeToken, setSidebarExchangeToken] = useState('');
  const [sidebarExchangeSubmitting, setSidebarExchangeSubmitting] = useState(false);
  const [payingVencimientoId, setPayingVencimientoId] = useState<string | null>(null);

  const black = state.cards.find((c) => c.tipo === 'Crédito') ?? state.cards[0];
  const disponible = black && black.limite ? black.limite - black.saldo : 0;

  // --- Análisis de Gastos por Categoría ---
  const expenseData = useMemo(() => {
    const expenses = state.movements.filter((m) => m.m < 0 && m.cur === 'Gs');
    
    const totalsByCategory: Record<string, { total: number; count: number; color: string; icon: string }> = {};
    
    const colors: Record<string, string> = {
      'Compras': '#e30613',       // Sudameris Brand Red
      'Servicios': '#3b82f6',     // Blue
      'Suscripciones': '#8b5cf6', // Violet
      'Salud': '#ef4444',         // Red
      'Gastronomía': '#10b981',   // Emerald
      'Vivienda': '#ec4899',      // Pink
      'Tarjetas': '#06b6d4',      // Cyan
      'Ahorro': '#f43f5e',        // Rose
    };

    const icons: Record<string, string> = {
      'Compras': '🛒',
      'Servicios': '⚡',
      'Suscripciones': '▶',
      'Salud': '💊',
      'Gastronomía': '☕',
      'Vivienda': '🏠',
      'Tarjetas': '▭',
      'Ahorro': '💼',
    };

    let grandTotal = 0;

    expenses.forEach((m) => {
      const cat = m.c || 'Otros';
      const absAmount = Math.abs(m.m);
      grandTotal += absAmount;

      if (!totalsByCategory[cat]) {
        totalsByCategory[cat] = {
          total: 0,
          count: 0,
          color: colors[cat] || '#6b7280',
          icon: icons[cat] || '💳',
        };
      }
      totalsByCategory[cat].total += absAmount;
      totalsByCategory[cat].count += 1;
    });

    const categoriesArray = Object.entries(totalsByCategory).map(([name, data]) => {
      const pct = grandTotal > 0 ? Math.round((data.total / grandTotal) * 100) : 0;
      return {
        name,
        total: data.total,
        count: data.count,
        color: data.color,
        icon: data.icon,
        pct,
      };
    }).sort((a, b) => b.total - a.total);

    return {
      categories: categoriesArray,
      grandTotal,
    };
  }, [state.movements]);

  // Filtrar movimientos de la categoría seleccionada
  const filteredCategoryMovements = useMemo(() => {
    if (!selectedCategory) return [];
    return state.movements.filter(
      (m) => m.m < 0 && m.cur === 'Gs' && m.c === selectedCategory
    );
  }, [state.movements, selectedCategory]);

  // Dibujar un anillo de donut dinámico basado en las categorías
  const svgPieSegments = useMemo(() => {
    let accumulatedAngle = 0;
    const r = 50;
    const circ = 2 * Math.PI * r;

    return expenseData.categories.map((cat) => {
      const strokeDasharray = `${(cat.total / expenseData.grandTotal) * circ} ${circ}`;
      const strokeDashoffset = `${-accumulatedAngle}`;
      
      accumulatedAngle += (cat.total / expenseData.grandTotal) * circ;

      return {
        ...cat,
        strokeDasharray,
        strokeDashoffset,
        percent: (cat.total / expenseData.grandTotal) * 100
      };
    });
  }, [expenseData]);

  // Obtener saludo según la hora local
  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Buenos días';
    if (hr < 19) return 'Buenas tardes';
    return 'Buenas noches';
  };

  const copyToClipboard = (text: string, msg: string) => {
    navigator.clipboard.writeText(text);
    showToast(msg);
  };

  return (
    <div style={{ animation: 'kin .3s ease', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Welcome Message Header with Sudameris Branding */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderBottom: '1px solid var(--border)', paddingBottom: '16px' }}>
        <div>
          <h1 style={{ fontFamily: "'Sora', sans-serif", fontSize: '24px', fontWeight: 800, margin: 0, color: 'var(--ink)' }}>
            {getGreeting()}, <span style={{ color: 'var(--coral)' }}>KHALED</span>
          </h1>
          <div style={{ fontSize: '12.5px', color: 'var(--muted)', marginTop: '4px', fontWeight: 600 }}>
            Último ingreso: 09-07-2026 a las 19:11:50 Hs. · IP: 181.121.45.10
          </div>
        </div>
        <button
          onClick={() => {
            setHideBalances(!hideBalances);
            showToast(hideBalances ? 'Saldos visibles 👁️' : 'Saldos ocultos de forma segura 🔒');
          }}
          style={{
            background: '#ffffff',
            border: '1.5px solid var(--border)',
            borderRadius: '10px',
            padding: '8px 14px',
            fontSize: '12.5px',
            fontWeight: 700,
            color: 'var(--ink-soft)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            transition: 'all 0.15s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'var(--coral)';
            e.currentTarget.style.color = 'var(--coral)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'var(--border)';
            e.currentTarget.style.color = 'var(--ink-soft)';
          }}
        >
          {hideBalances ? '👁️ Mostrar saldos' : '🔒 Ocultar saldos'}
        </button>
      </div>

      {/* Main Grid: Accounts List (Left Column) & Sidebar Cards (Right Column) */}
      <div className="k-app2" style={{ display: 'grid', gridTemplateColumns: '1.8fr 1fr', gap: '24px' }}>
        
        {/* Left Column: Account cards (SUDAMERIS style) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* FUSIÓN BANNER / WIZARD CARD */}
          <div style={{
            background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
            border: '2px solid #e30613',
            borderRadius: '20px',
            padding: '24px',
            color: '#ffffff',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: '0 10px 25px rgba(227, 6, 19, 0.15)',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}>
            {/* Red brand highlight dot & title */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: '#e30613' }} />
              <span style={{ fontSize: '10px', fontWeight: 900, letterSpacing: '1.5px', textTransform: 'uppercase', color: '#f8fafc' }}>
                FUSIÓN BANCARIA HISTÓRICA: KUARA + SUDAMERIS
              </span>
            </div>

            {!unificationOpen ? (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                <div style={{ flex: '1', minWidth: '280px' }}>
                  <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: '19px', fontWeight: 850, margin: '0 0 8px', color: '#ffffff', lineHeight: 1.3 }}>
                    Unificá tus cuentas y sumá <span style={{ color: '#fca5a5' }}>₲ 4.500.000</span> al instante
                  </h3>
                  <p style={{ fontSize: '12.5px', color: '#cbd5e1', margin: 0, lineHeight: 1.5 }}>
                    Por la absorción de Sudameris, todos los clientes acceden a la acreditación de saldos unificados, mantenimiento 100% bonificado en su tarjeta Black de por vida y unificación inmediata sin sucursales.
                  </p>
                </div>
                <button
                  onClick={() => setUnificationOpen(true)}
                  style={{
                    background: '#e30613',
                    color: '#ffffff',
                    border: 'none',
                    padding: '12px 20px',
                    borderRadius: '12px',
                    fontWeight: 800,
                    fontSize: '12.5px',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    boxShadow: '0 4px 12px rgba(227, 6, 19, 0.3)',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-1px)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; }}
                >
                  MIGRAR CUENTA EX-SUDAMERIS ➔
                </button>
              </div>
            ) : (
              <div style={{ background: 'rgba(255,255,255,0.04)', padding: '20px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.08)' }}>
                {isUnifying ? (
                  <div style={{ textAlign: 'center', padding: '20px 0' }}>
                    <div style={{ width: '40px', height: '40px', border: '3.5px solid rgba(255,255,255,0.1)', borderTopColor: '#e30613', borderRadius: '50%', margin: '0 auto 16px', animation: 'spin 1s linear infinite' }} />
                    <h4 style={{ fontSize: '15px', fontWeight: 800, color: '#ffffff', margin: '0 0 4px' }}>Estableciendo conexión segura...</h4>
                    <p style={{ fontSize: '12px', color: '#94a3b8', margin: 0 }}>Consultando saldo y credenciales en base de datos central de ex-Sudameris Paraguay.</p>
                  </div>
                ) : (
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    if (!sudamerisAccNum.trim()) {
                      showToast('Por favor, ingresá el número de cuenta Sudameris', 'error');
                      return;
                    }
                    setIsUnifying(true);
                    setTimeout(async () => {
                      setIsUnifying(false);
                      const res = await unifySudamerisAccount(sudamerisAccNum);
                      if (res.ok) {
                        setReceipt(res.receipt);
                        setUnificationOpen(false);
                        setSudamerisAccNum('');
                        showToast('¡Cuenta unificada con éxito! 🏛️');
                      } else {
                        showToast(res.error, 'error');
                      }
                    }, 2000);
                  }}>
                    <h4 style={{ fontSize: '15px', fontWeight: 800, color: '#ffffff', margin: '0 0 12px' }}>
                      Asistente de Unificación de Cuentas
                    </h4>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '16px' }}>
                      <div>
                        <label style={{ fontSize: '11px', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                          CI del Titular (Verificada)
                        </label>
                        <input
                          type="text"
                          disabled
                          value={state.profile.doc}
                          style={{
                            width: '100%',
                            background: 'rgba(255,255,255,0.05)',
                            border: '1.5px solid rgba(255,255,255,0.1)',
                            borderRadius: '10px',
                            padding: '10px 12px',
                            color: '#94a3b8',
                            fontSize: '13.5px',
                            fontWeight: 700,
                          }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: '11px', fontWeight: 800, color: '#ffffff', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                          Nro de Cuenta Sudameris
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="15-283940-02"
                          value={sudamerisAccNum}
                          onChange={(e) => setSudamerisAccNum(e.target.value)}
                          style={{
                            width: '100%',
                            background: 'rgba(255,255,255,0.08)',
                            border: '1.5px solid rgba(255,255,255,0.15)',
                            borderRadius: '10px',
                            padding: '10px 12px',
                            color: '#ffffff',
                            fontSize: '13.5px',
                            fontWeight: 700,
                          }}
                        />
                      </div>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                      <button
                        type="button"
                        onClick={() => { setUnificationOpen(false); setSudamerisAccNum(''); }}
                        style={{
                          background: 'transparent',
                          color: '#cbd5e1',
                          border: '1px solid rgba(255,255,255,0.15)',
                          padding: '10px 16px',
                          borderRadius: '8px',
                          fontSize: '12.5px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        style={{
                          background: '#e30613',
                          color: '#ffffff',
                          border: 'none',
                          padding: '10px 18px',
                          borderRadius: '8px',
                          fontSize: '12.5px',
                          fontWeight: 800,
                          cursor: 'pointer',
                        }}
                      >
                        Unificar Fondos ➔
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
            <h2 style={{ fontFamily: "'Sora', sans-serif", fontSize: '17px', fontWeight: 850, margin: 0, color: 'var(--ink)' }}>
              Posición Consolidada de Cuentas
            </h2>
            <span 
              onClick={() => navigate('/app/cuentas')} 
              style={{ fontSize: '13px', fontWeight: 700, color: 'var(--coral)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              Ver todas las cuentas ➔
            </span>
          </div>

          {state.accounts.map((acc) => (
            <div
              key={acc.id}
              style={{
                background: '#ffffff',
                border: '1px solid var(--border)',
                borderRadius: '16px',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                transition: 'all 0.2s ease',
                boxShadow: '0 2px 6px rgba(0,0,0,0.015)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-strong)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.03)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border)';
                e.currentTarget.style.boxShadow = '0 2px 6px rgba(0,0,0,0.015)';
              }}
            >
              {/* Top row with details */}
              <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '16px', justifyContent: 'space-between' }}>
                
                {/* Dark grey Account Container badge */}
                <div style={{
                  background: 'var(--ink)',
                  borderRadius: '10px',
                  padding: '10px 16px',
                  color: '#ffffff',
                  minWidth: '200px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '2px'
                }}>
                  <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 800, color: '#94a3b8' }}>
                    {acc.tipo} ({acc.cur})
                  </span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '13.5px', fontWeight: 700, color: '#f8fafc' }}>
                    {acc.numero}
                  </span>
                </div>

                {/* Account Titular */}
                <div style={{ flex: '1', minWidth: '150px' }}>
                  <div style={{ fontSize: '10px', color: 'var(--muted)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Titular de Cuenta
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: 750, color: 'var(--ink-soft)', marginTop: '4px' }}>
                    {state.profile.nombre}
                  </div>
                </div>

                {/* Account Balance */}
                <div style={{ textAlign: 'right', minWidth: '160px' }}>
                  <div style={{ fontSize: '10px', color: 'var(--muted)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Saldo Disponible
                  </div>
                  <div style={{ 
                    fontFamily: "'Sora', sans-serif", 
                    fontSize: '22px', 
                    fontWeight: 900, 
                    color: acc.cur === 'USD' ? 'var(--teal)' : 'var(--ink)', 
                    marginTop: '2px',
                    transition: 'all 0.2s'
                  }}>
                    {hideBalances ? `${acc.cur} •••••••` : fmt(acc.saldo, acc.cur)}
                  </div>
                </div>

              </div>

              {/* Divider line */}
              <div style={{ height: '1px', background: 'var(--border)' }} />

              {/* Bottom Row: Actions list styled strictly like Sudameris links */}
              <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
                
                <button
                  onClick={() => navigate('/app/cuentas')}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: 700,
                    color: 'var(--ink-soft)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '4px 8px',
                    borderRadius: '6px',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--coral)'; e.currentTarget.style.background = 'rgba(0,0,0,0.02)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--ink-soft)'; e.currentTarget.style.background = 'transparent'; }}
                >
                  📊 Ver movimientos
                </button>

                <button
                  onClick={() => navigate('/app/transferencias')}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: 700,
                    color: 'var(--ink-soft)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '4px 8px',
                    borderRadius: '6px',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--coral)'; e.currentTarget.style.background = 'rgba(0,0,0,0.02)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--ink-soft)'; e.currentTarget.style.background = 'transparent'; }}
                >
                  ⇄ Transferir fondos
                </button>

                <button
                  onClick={() => navigate('/app/pagos')}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: 700,
                    color: 'var(--ink-soft)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '4px 8px',
                    borderRadius: '6px',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--coral)'; e.currentTarget.style.background = 'rgba(0,0,0,0.02)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--ink-soft)'; e.currentTarget.style.background = 'transparent'; }}
                >
                  ⊞ Pagar servicios
                </button>

                <button
                  onClick={() => copyToClipboard(acc.numero, `¡Número de cuenta ${acc.numero} copiado! 📋`)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: 700,
                    color: 'var(--muted)',
                    marginLeft: 'auto',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '4px 8px',
                    borderRadius: '6px',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--coral)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--muted)'; }}
                >
                  📋 Copiar Nro
                </button>

              </div>

            </div>
          ))}

          {/* INTERACTIVE BILLS & PAYMENT AGENDA WIDGET */}
          <div style={{
            background: '#ffffff',
            border: '1px solid var(--border)',
            borderRadius: '16px',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            marginTop: '8px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: '16px', fontWeight: 850, margin: 0, color: 'var(--ink)' }}>
                Agenda de Vencimientos e Impuestos (Fusión Integrada)
              </h3>
              <span 
                onClick={() => navigate('/app/pagos')} 
                style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--coral)', cursor: 'pointer' }}
              >
                Ver todos ➔
              </span>
            </div>

            {state.vencimientos.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--muted)', fontSize: '13.5px', fontWeight: 600 }}>
                🎉 ¡Al día! No tenés vencimientos pendientes de pago para este mes.
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                {state.vencimientos.map((v) => {
                  return (
                    <div 
                      key={v.id}
                      style={{
                        background: '#f8fafc',
                        border: '1.5px solid var(--border)',
                        borderRadius: '12px',
                        padding: '16px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '12px',
                        transition: 'all 0.2s',
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--coral)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; }}
                    >
                      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#ffffff', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>
                          {v.ic}
                        </div>
                        <div>
                          <strong style={{ fontSize: '13.5px', color: 'var(--ink)', display: 'block' }}>{v.nombre}</strong>
                          <span style={{ fontSize: '11.5px', color: 'var(--muted)', fontWeight: 600 }}>{v.vence}</span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: '10px', marginTop: '4px' }}>
                        <div>
                          <span style={{ fontSize: '10px', color: 'var(--muted)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.3px' }}>Monto a pagar</span>
                          <strong style={{ display: 'block', fontSize: '15px', color: 'var(--ink)', fontWeight: 900 }}>{fmt(v.monto, 'Gs')}</strong>
                        </div>
                        
                        <button
                          onClick={async () => {
                            if (!state.autoToken) {
                              const token = prompt('Para pagar ' + v.nombre + ', ingresá tu Token de Seguridad de 6 dígitos:');
                              if (token === null) return;
                              if (!token.trim()) {
                                showToast('Debés ingresar tu token para continuar', 'error');
                                return;
                              }
                              setPayingVencimientoId(v.id);
                              const res = await payVencimiento(v.id, token);
                              setPayingVencimientoId(null);
                              if (res.ok) {
                                setReceipt(res.receipt);
                                showToast('¡Servicio pagado correctamente! ⚡');
                              } else {
                                showToast(res.error, 'error');
                              }
                            } else {
                              setPayingVencimientoId(v.id);
                              const res = await payVencimiento(v.id);
                              setPayingVencimientoId(null);
                              if (res.ok) {
                                setReceipt(res.receipt);
                                showToast('¡Servicio pagado correctamente! ⚡');
                              } else {
                                showToast(res.error, 'error');
                              }
                            }
                          }}
                          disabled={payingVencimientoId === v.id}
                          style={{
                            background: 'var(--coral)',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '8px',
                            padding: '8px 14px',
                            fontSize: '12px',
                            fontWeight: 800,
                            cursor: payingVencimientoId === v.id ? 'default' : 'pointer',
                            opacity: payingVencimientoId === v.id ? 0.7 : 1,
                            boxShadow: '0 2px 6px rgba(227, 6, 19, 0.15)',
                            transition: 'all 0.15s'
                          }}
                          onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--coral-dark)'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--coral)'; }}
                        >
                          {payingVencimientoId === v.id ? '…' : 'PAGAR ⚡'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

        {/* Right Column: Sidebar Panels (SUDAMERIS Actions & Marketing) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* COTIZACIONES & CAMBIO DE DIVISAS WIDGET */}
          <div style={{
            background: '#ffffff',
            border: '1px solid var(--border)',
            borderRadius: '16px',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 800, color: 'var(--muted)' }}>
                Cotización de Divisas (BCP)
              </span>
              <span style={{ fontSize: '10px', background: 'rgba(16,185,129,0.1)', color: 'var(--green)', fontWeight: 800, padding: '3px 8px', borderRadius: '20px' }}>
                ● EN VIVO
              </span>
            </div>

            {/* Rates list */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '10px', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--ink-soft)' }}>🇺🇸 Dólar (USD)</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginTop: '4px', fontWeight: 800 }}>
                  <span style={{ color: 'var(--muted)' }}>C: 7.500</span>
                  <span style={{ color: 'var(--coral)' }}>V: 7.580</span>
                </div>
              </div>
              <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '10px', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--ink-soft)' }}>🇪🇺 Euro (EUR)</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginTop: '4px', fontWeight: 800 }}>
                  <span style={{ color: 'var(--muted)' }}>C: 8.100</span>
                  <span style={{ color: 'var(--coral)' }}>V: 8.220</span>
                </div>
              </div>
            </div>

            <div style={{ background: 'var(--bg)', borderRadius: '12px', padding: '14px', border: '1px dashed var(--border)' }}>
              <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--ink-soft)', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>
                🔄 Operar Cambio de Divisas
              </span>
              
              <div style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
                <button
                  type="button"
                  onClick={() => { setSidebarExchangeType('buy'); }}
                  style={{
                    flex: 1,
                    background: sidebarExchangeType === 'buy' ? 'var(--ink)' : '#ffffff',
                    color: sidebarExchangeType === 'buy' ? '#ffffff' : 'var(--ink-soft)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    padding: '6px',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Comprar USD
                </button>
                <button
                  type="button"
                  onClick={() => { setSidebarExchangeType('sell'); }}
                  style={{
                    flex: 1,
                    background: sidebarExchangeType === 'sell' ? 'var(--ink)' : '#ffffff',
                    color: sidebarExchangeType === 'sell' ? '#ffffff' : 'var(--ink-soft)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    padding: '6px',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Vender USD
                </button>
              </div>

              <div>
                <label style={{ fontSize: '10.5px', fontWeight: 750, color: 'var(--muted)', display: 'block', marginBottom: '4px' }}>
                  {sidebarExchangeType === 'buy' ? 'Monto a entregar (₲ Gs.)' : 'Monto a entregar ($ USD)'}
                </label>
                <input
                  type="text"
                  placeholder={sidebarExchangeType === 'buy' ? '758000' : '100'}
                  value={sidebarExchangeAmount}
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^0-9.]/g, '');
                    setSidebarExchangeAmount(val);
                  }}
                  style={{
                    width: '100%',
                    background: '#ffffff',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    padding: '8px 10px',
                    fontSize: '13px',
                    fontWeight: 700,
                    marginBottom: '8px'
                  }}
                />

                {parseFloat(sidebarExchangeAmount) > 0 && (
                  <div style={{ background: '#ffffff', border: '1px solid var(--border)', borderRadius: '8px', padding: '8px 10px', fontSize: '11px', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                      <span style={{ color: 'var(--muted)', fontWeight: 600 }}>Tasa aplicada:</span>
                      <span style={{ fontWeight: 700 }}>₲ {sidebarExchangeType === 'buy' ? '7.580' : '7.500'}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0', borderTop: '1px solid var(--border)', marginTop: '4px', paddingTop: '4px' }}>
                      <span style={{ color: 'var(--muted)', fontWeight: 700 }}>Recibís estimado:</span>
                      <span style={{ fontWeight: 800, color: 'var(--green)' }}>
                        {sidebarExchangeType === 'buy'
                          ? `$ ${(parseFloat(sidebarExchangeAmount) / 7580).toFixed(2)} USD`
                          : `₲ ${Math.round(parseFloat(sidebarExchangeAmount) * 7500).toLocaleString('es-PY')} Gs`
                        }
                      </span>
                    </div>
                  </div>
                )}

                {/* Security token input if autoToken is disabled */}
                {!state.autoToken && (
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="Token de 6 dígitos"
                    value={sidebarExchangeToken}
                    onChange={(e) => setSidebarExchangeToken(e.target.value.replace(/[^0-9]/g, ''))}
                    style={{
                      width: '100%',
                      background: '#ffffff',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                      padding: '8px 10px',
                      fontSize: '12px',
                      textAlign: 'center',
                      letterSpacing: '2px',
                      fontWeight: 800,
                      marginBottom: '8px'
                    }}
                  />
                )}

                <button
                  type="button"
                  onClick={async () => {
                    const amt = parseFloat(sidebarExchangeAmount);
                    if (isNaN(amt) || amt <= 0) {
                      showToast('Ingresá un monto válido', 'error');
                      return;
                    }

                    const usdId = state.accounts.find((a) => a.cur === 'USD')?.id ?? 'usd';
                    const gsId = state.accounts.find((a) => a.cur === 'Gs')?.id ?? 'ca';
                    const fromId = sidebarExchangeType === 'buy' ? gsId : usdId;
                    const toId = sidebarExchangeType === 'buy' ? usdId : gsId;
                    const rate = sidebarExchangeType === 'buy' ? 7580 : 7500;
                    const delivering = amt;
                    const receiving = sidebarExchangeType === 'buy' ? Math.round((delivering / 7580) * 100) / 100 : Math.round(delivering * 7500);

                    setSidebarExchangeSubmitting(true);
                    const res = await exchangeCurrency({
                      fromId,
                      toId,
                      amountFrom: delivering,
                      amountTo: receiving,
                      rate,
                      token: state.autoToken ? undefined : sidebarExchangeToken
                    });
                    setSidebarExchangeSubmitting(false);

                    if (res.ok) {
                      setReceipt(res.receipt);
                      setSidebarExchangeAmount('');
                      setSidebarExchangeToken('');
                      showToast('¡Divisas cambiadas exitosamente!');
                    } else {
                      showToast(res.error, 'error');
                    }
                  }}
                  disabled={sidebarExchangeSubmitting}
                  style={{
                    width: '100%',
                    background: 'var(--ink)',
                    color: '#ffffff',
                    border: 'none',
                    padding: '10px',
                    borderRadius: '8px',
                    fontWeight: 800,
                    fontSize: '12px',
                    cursor: sidebarExchangeSubmitting ? 'default' : 'pointer',
                    opacity: sidebarExchangeSubmitting ? 0.7 : 1,
                    transition: 'background 0.2s'
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--coral)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--ink)'; }}
                >
                  {sidebarExchangeSubmitting ? 'PROCESANDO…' : 'CONFIRMAR CAMBIO ⇄'}
                </button>
              </div>
            </div>
          </div>

          {/* Header Action panel */}
          <div style={{
            background: '#ffffff',
            border: '1px solid var(--border)',
            borderRadius: '16px',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px'
          }}>
            <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 800, color: 'var(--muted)' }}>
              Autorizaciones y Seguridad
            </span>
            
            {/* Soft Token Generator Widget */}
            <div style={{
              background: '#f8fafc',
              border: '1.5px solid var(--border)',
              borderRadius: '12px',
              padding: '14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '11.5px', fontWeight: 800, color: 'var(--ink-soft)', textTransform: 'uppercase', letterSpacing: '0.3px' }}>
                  🔑 Token Digital Kuara-Sudameris
                </span>
                <span 
                  onClick={() => {
                    const cleanToken = tokenCode.replace(/\D/g, '');
                    navigator.clipboard.writeText(cleanToken);
                    showToast('¡Token copiado al portapapeles! 📋');
                  }}
                  style={{ fontSize: '11px', color: 'var(--coral)', fontWeight: 800, cursor: 'pointer' }}
                >
                  Copiar 📋
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{
                  fontFamily: "'Sora', sans-serif",
                  fontSize: '22px',
                  fontWeight: 900,
                  letterSpacing: '2px',
                  color: 'var(--ink)'
                }}>
                  {tokenCode.slice(0, 3)}-{tokenCode.slice(3)}
                </span>
                
                {/* Visual ticking countdown ring using CSS conic progress */}
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: `conic-gradient(var(--coral) ${(tokenTimeLeft / 30) * 360}deg, #e2e8f0 0deg)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative'
                }}>
                  <div style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    background: '#f8fafc',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '10px',
                    fontWeight: 900,
                    color: 'var(--ink-soft)'
                  }}>
                    {tokenTimeLeft}
                  </div>
                </div>
              </div>
            </div>

            <div 
              onClick={toggleAutoToken}
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between', 
                background: 'var(--bg)', 
                padding: '12px', 
                borderRadius: '10px',
                cursor: 'pointer',
                userSelect: 'none',
                border: state.autoToken ? '1px solid rgba(16,185,129,0.2)' : '1px solid transparent',
                transition: 'all 0.2s'
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink)' }}>Firma Rápida Móvil</span>
                <span style={{ fontSize: '11px', color: 'var(--muted)' }}>Aprobación rápida sin ingresar el token</span>
              </div>
              <div style={{
                width: '40px',
                height: '20px',
                borderRadius: '999px',
                background: state.autoToken ? 'var(--green)' : '#cbd5e1',
                position: 'relative',
                padding: '2px',
                transition: 'background-color 0.2s'
              }}>
                <div style={{
                  width: '16px',
                  height: '16px',
                  borderRadius: '50%',
                  background: '#ffffff',
                  position: 'absolute',
                  left: state.autoToken ? '22px' : '2px',
                  top: '2px',
                  transition: 'left 0.2s ease',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                }} />
              </div>
            </div>

            {/* Large red Sudameris Request Button */}
            <button
              onClick={() => {
                navigate('/app/prestamos');
                showToast('Redirigiendo a solicitud de préstamos pre-aprobados 💰');
              }}
              style={{
                width: '100%',
                background: 'var(--coral)',
                border: 'none',
                color: '#ffffff',
                fontWeight: 800,
                fontSize: '13px',
                padding: '14px',
                borderRadius: '11px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 4px 10px rgba(227, 6, 19, 0.15)',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'var(--coral-dark)';
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'var(--coral)';
                e.currentTarget.style.transform = 'none';
              }}
            >
              SOLICITAR NUEVO PRODUCTO ➔
            </button>
          </div>

          {/* Kuara Black Card Credit limits */}
          <div style={{
            background: '#ffffff',
            border: '1px solid var(--border)',
            borderRadius: '16px',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}>
            <div style={{ fontWeight: 800, fontSize: '14px', color: 'var(--ink)' }}>Tarjeta de Crédito Activa</div>
            <div style={{ 
              background: 'linear-gradient(135deg, #1e293b, #0f172a)', 
              borderRadius: '12px', 
              padding: '18px', 
              color: '#ffffff',
              boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <div style={{ position: 'absolute', bottom: '-20px', right: '-20px', width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(227, 6, 19, 0.15)' }} />
              <div style={{ fontSize: '11px', opacity: 0.7, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Crédito disponible</div>
              <div style={{ fontFamily: "'Sora', sans-serif", fontSize: '22px', fontWeight: 900, marginTop: '2px' }}>
                {hideBalances ? 'Gs. •••••••' : fmt(disponible, 'Gs')}
              </div>
              <div style={{ fontSize: '11px', opacity: 0.7, marginTop: '16px', fontFamily: 'monospace', letterSpacing: '2px' }}>
                •••• •••• •••• {black?.last4}
              </div>
            </div>
            <button
              onClick={() => navigate('/app/tarjetas')}
              style={{
                width: '100%',
                background: '#f8fafc',
                border: '1px solid var(--border)',
                borderRadius: '10px',
                padding: '10px',
                fontWeight: 700,
                fontSize: '12.5px',
                color: 'var(--ink-soft)',
                cursor: 'pointer',
                transition: 'all 0.15s'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = '#f1f5f9'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = '#f8fafc'; }}
            >
              Administrar Tarjeta
            </button>
          </div>

        </div>

      </div>

      {/* Middle row: Últimos Movimientos (Left) & Análisis de Gastos (Right) */}
      <div className="k-app2" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px', marginTop: '8px' }}>
        
        {/* Left Card: Últimos Movimientos */}
        <div style={{
          background: '#ffffff',
          border: '1px solid var(--border)',
          borderRadius: '16px',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: '16px', fontWeight: 850, margin: 0, color: 'var(--ink)' }}>
              Últimos Movimientos
            </h3>
            <span 
              onClick={() => navigate('/app/cuentas')} 
              style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--coral)', cursor: 'pointer' }}
            >
              Ver extracto ➔
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {state.movements.slice(0, 5).map((m, i) => (
              <div 
                key={m.id} 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '12px', 
                  padding: '12px 0', 
                  borderBottom: i < 4 ? '1px solid var(--border)' : 'none' 
                }}
              >
                <div style={{ 
                  width: '38px', 
                  height: '38px', 
                  borderRadius: '10px', 
                  background: '#f8fafc', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  fontSize: '16px',
                  border: '1px solid var(--border)'
                }}>
                  {m.ic}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '13.5px', color: 'var(--ink)' }}>{m.d}</div>
                  <div style={{ fontSize: '11.5px', color: 'var(--muted)', marginTop: '2px', fontWeight: 500 }}>
                    {fmtWhen(m.ts)} · {m.c}
                  </div>
                </div>
                <div style={{ fontWeight: 850, fontSize: '14px', color: m.m > 0 ? 'var(--green)' : 'var(--ink)' }}>
                  {m.m > 0 ? '+' : ''}
                  {fmt(m.m, m.cur)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Card: Interactive SVG expense ring */}
        <div style={{
          background: '#ffffff',
          border: '1px solid var(--border)',
          borderRadius: '16px',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}>
          <div>
            <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: '16px', fontWeight: 850, margin: 0, color: 'var(--ink)' }}>
              Distribución de Consumos (Gs)
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--muted)', margin: '3px 0 0', fontWeight: 600 }}>
              Hacé clic en el anillo para filtrar egresos
            </p>
          </div>

          {expenseData.grandTotal === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px 0', color: 'var(--muted)' }}>
              Sin registros de egresos para graficar.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', alignItems: 'center' }}>
              <div style={{ position: 'relative', width: '150px', height: '150px' }}>
                <svg width="100%" height="100%" viewBox="0 0 120 120" style={{ transform: 'rotate(-90deg)' }}>
                  <circle cx="60" cy="60" r="50" fill="transparent" stroke="#f1f5f9" strokeWidth="12" />
                  {svgPieSegments.map((seg, idx) => (
                    <circle
                      key={idx}
                      cx="60"
                      cy="60"
                      r="50"
                      fill="transparent"
                      stroke={seg.color}
                      strokeWidth="12"
                      strokeDasharray={seg.strokeDasharray}
                      strokeDashoffset={seg.strokeDashoffset}
                      style={{ transition: 'all 0.4s ease', cursor: 'pointer' }}
                      onClick={() => {
                        setSelectedCategory(selectedCategory === seg.name ? null : seg.name);
                      }}
                    />
                  ))}
                </svg>
                {/* Center text overlay */}
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  pointerEvents: 'none',
                  textAlign: 'center',
                }}>
                  <span style={{ fontSize: '9px', color: 'var(--muted)', fontWeight: 800, textTransform: 'uppercase' }}>Consumos</span>
                  <span style={{ fontFamily: "'Sora', sans-serif", fontSize: '15px', fontWeight: 900, color: 'var(--ink)', marginTop: '1px' }}>
                    {fmt(-expenseData.grandTotal, 'Gs')}
                  </span>
                </div>
              </div>

              {/* Mini Horizontal Legend list */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
                {expenseData.categories.slice(0, 4).map((cat) => (
                  <div
                    key={cat.name}
                    onClick={() => setSelectedCategory(selectedCategory === cat.name ? null : cat.name)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '4px 8px',
                      borderRadius: '6px',
                      background: selectedCategory === cat.name ? 'rgba(227,6,19,0.05)' : '#f8fafc',
                      border: `1px solid ${selectedCategory === cat.name ? 'var(--coral)' : 'var(--border)'}`,
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      color: 'var(--ink-soft)'
                    }}
                  >
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: cat.color }} />
                    {cat.name} ({cat.pct}%)
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Selected Category Details Drawer under the graph */}
      {selectedCategory && (
        <div style={{ 
          background: '#ffffff', 
          border: '1px solid var(--border)', 
          borderRadius: '16px', 
          padding: '20px', 
          animation: 'kin .2s ease' 
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h4 style={{ fontSize: '14px', fontWeight: 800, margin: 0, color: 'var(--ink)' }}>
              Detalle de egresos en: <span style={{ color: 'var(--coral)' }}>{selectedCategory}</span>
            </h4>
            <button
              onClick={() => setSelectedCategory(null)}
              style={{ background: '#f8fafc', border: '1px solid var(--border)', color: 'var(--ink-soft)', fontSize: '11.5px', fontWeight: 700, padding: '4px 10px', borderRadius: '6px', cursor: 'pointer' }}
            >
              ✕ Limpiar Filtro
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {filteredCategoryMovements.map((m) => (
              <div
                key={m.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  borderRadius: '10px',
                  background: 'var(--bg)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '16px' }}>{m.ic}</span>
                  <div>
                    <strong style={{ fontSize: '13px', color: 'var(--ink)' }}>{m.d}</strong>
                    <span style={{ fontSize: '11.5px', color: 'var(--muted)', marginLeft: '10px' }}>
                      {fmtWhen(m.ts)}
                    </span>
                  </div>
                </div>
                <strong style={{ fontSize: '13px', color: 'var(--coral)' }}>
                  {fmt(m.m, m.cur)}
                </strong>
              </div>
            ))}
          </div>
        </div>
      )}

      {receipt && (
        <ReceiptModal
          receipt={receipt}
          onClose={() => setReceipt(null)}
        />
      )}

    </div>
  );
}
