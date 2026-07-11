import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { appTitles } from '../../data/mockData';
import { useBank } from '../../context/BankContext';
import { useToast } from '../../context/ToastContext';
import { fmtWhen } from '../../lib/format';

export default function AppTopbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { state, markNotifsRead, tokenCode, tokenTimeLeft, toggleAutoToken } = useBank();
  const { showToast } = useToast();
  const page = location.pathname.split('/').pop() || 'resumen';
  const title = appTitles[page] || '';
  const [notifOpen, setNotifOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const searchIndex = [
    { label: 'Resumen de Cuentas', path: '/app/resumen', keywords: ['resumen', 'inicio', 'saldos', 'movimientos', 'dashboard'] },
    { label: 'Cajas de Ahorro y Cuentas Corrientes', path: '/app/cuentas', keywords: ['cuentas', 'saldo', 'caja de ahorro', 'cuenta corriente', 'extractos', 'movimientos'] },
    { label: 'Transferencias (SIPAP / Alias)', path: '/app/transferencias', keywords: ['transferir', 'pagar', 'sipap', 'enviar dinero', 'alias', 'agenda'] },
    { label: 'Pagar ANDE (Electricidad)', path: '/app/pagos', keywords: ['ande', 'ande luz', 'pagar ande', 'electricidad', 'luz'] },
    { label: 'Pagar ESSAP (Agua)', path: '/app/pagos', keywords: ['essap', 'agua', 'pagar essap'] },
    { label: 'Pagar Tigo / Personal (Factura/Recarga)', path: '/app/pagos', keywords: ['tigo', 'personal', 'celular', 'recarga', 'facturas'] },
    { label: 'Pago de Impuestos (SET)', path: '/app/pagos', keywords: ['set', 'impuestos', 'tributacion', 'declaracion'] },
    { label: 'Mis Tarjetas de Crédito y Débito', path: '/app/tarjetas', keywords: ['tarjetas', 'visa', 'mastercard', 'límite', 'bloquear', 'adicional'] },
    { label: 'Inversiones y Simular Plazo Fijo', path: '/app/inversiones', keywords: ['inversión', 'plazo fijo', 'fondos', 'interés', 'simular plazo fijo'] },
    { label: 'Simular y Solicitar Préstamos', path: '/app/prestamos', keywords: ['préstamo', 'crédito', 'cuotas', 'solicitar préstamo'] },
    { label: 'Banca Empresas (Pymes y Autorizaciones)', path: '/app/empresas', keywords: ['empresas', 'pymes', 'autorizar', 'firmas', 'operador', 'banca empresas'] },
    { label: 'Centralización de Trámites y Reclamos', path: '/app/tramites', keywords: ['tramites', 'tramite', 'consultar', 'solicitar', 'ticket', 'reclamo', 'queja', 'chequera', 'reposicion'] },
    { label: 'Gestionar Límites Transaccionales', path: '/app/configuraciones', keywords: ['limites', 'limite', 'ajustes', 'configurar', 'preferencias', 'version'] },
    { label: 'Mi Perfil de Usuario', path: '/app/perfil', keywords: ['perfil', 'usuario', 'datos', 'cambiar contraseña', 'biometría'] },
  ];

  const suggestions = searchQuery.trim() === ''
    ? []
    : searchIndex.filter(item =>
        item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.keywords.some(k => k.toLowerCase().includes(searchQuery.toLowerCase()))
      );

  const unread = state.notifs.filter((n) => !n.read).length;

  useEffect(() => {
    if (!notifOpen) return;
    const close = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [notifOpen]);

  const toggleNotifs = () => {
    const next = !notifOpen;
    setNotifOpen(next);
    if (next && unread > 0) markNotifsRead();
  };

  return (
    <div
      style={{
        height: '75px',
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 32px',
        gap: '16px',
        position: 'sticky',
        top: 0,
        zIndex: 20,
      }}
    >
      <div style={{ fontFamily: "'Sora', sans-serif", fontWeight: 800, fontSize: '20px', color: 'var(--ink)' }}>
        {title}
      </div>

      {/* Buscador Global (Omnibox) */}
      <div style={{ position: 'relative', width: '280px', display: 'flex', flexDirection: 'column', marginLeft: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', background: '#f1f5f9', borderRadius: '10px', padding: '6px 12px', border: '1px solid #cbd5e1' }}>
          <span style={{ fontSize: '13px', marginRight: '6px', color: '#64748b' }}>🔍</span>
          <input
            type="text"
            placeholder="Buscar funciones (ej. pagar ANDE)"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
            style={{
              background: 'transparent',
              border: 'none',
              outline: 'none',
              fontSize: '13px',
              width: '100%',
              color: 'var(--ink)'
            }}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '11px', color: '#94a3b8', padding: '2px' }}
            >
              ✕
            </button>
          )}
        </div>

        {showSuggestions && suggestions.length > 0 && (
          <div style={{
            position: 'absolute',
            top: '42px',
            left: 0,
            right: 0,
            background: '#ffffff',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
            border: '1px solid #e2e8f0',
            borderRadius: '10px',
            zIndex: 99,
            maxHeight: '220px',
            overflowY: 'auto',
            padding: '4px'
          }}>
            {suggestions.map((s, idx) => (
              <div
                key={idx}
                onMouseDown={() => {
                  navigate(s.path);
                  setSearchQuery('');
                  setShowSuggestions(false);
                }}
                style={{
                  padding: '8px 12px',
                  fontSize: '12.5px',
                  cursor: 'pointer',
                  borderRadius: '6px',
                  color: 'var(--ink)',
                  fontWeight: 600,
                  transition: 'background-color 0.1s'
                }}
                className="hover:bg-slate-50 hover:text-red-600"
              >
                {s.label}
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '14px' }}>
        
        {/* Interruptor Auto-Token (Firma Rápida) */}
        <div
          onClick={() => {
            toggleAutoToken();
            showToast(!state.autoToken ? 'Firma rápida activada (autorización automática) ⚡' : 'Firma rápida desactivada (mayor seguridad) 🔒');
          }}
          title="Activar/desactivar la autorización automática sin ingresar tokens"
          style={{
            background: state.autoToken ? 'rgba(16, 185, 129, 0.06)' : 'rgba(0, 0, 0, 0.03)',
            border: state.autoToken ? '1.5px solid rgba(16, 185, 129, 0.25)' : '1.5px solid rgba(0, 0, 0, 0.08)',
            borderRadius: '12px',
            padding: '5px 12px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            cursor: 'pointer',
            userSelect: 'none',
            transition: 'all 0.2s ease',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '8.5px', textTransform: 'uppercase', color: 'var(--muted)', letterSpacing: '0.5px', fontWeight: 800 }}>Firma Rápida</span>
            <span style={{ fontSize: '11px', fontWeight: 800, color: state.autoToken ? '#10b981' : 'var(--ink-soft)' }}>
              {state.autoToken ? '⚡ AUTOMÁTICA' : '🔒 MANUAL'}
            </span>
          </div>
          <div
            style={{
              width: '30px',
              height: '16px',
              borderRadius: '99px',
              background: state.autoToken ? '#10b981' : '#cbd5e1',
              position: 'relative',
              transition: 'background-color 0.2s',
            }}
          >
            <div
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                background: '#fff',
                position: 'absolute',
                top: '3px',
                left: state.autoToken ? '17px' : '3px',
                transition: 'left 0.2s',
                boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
              }}
            />
          </div>
        </div>

        {/* Token Digital rotativo (Light theme) */}
        <div
          onClick={() => {
            navigator.clipboard.writeText(tokenCode);
            showToast('¡Token de seguridad copiado al portapapeles! 📋');
          }}
          title="Hacé clic para copiar tu token de seguridad rotativo"
          style={{
            background: '#f8fafc',
            color: 'var(--ink)',
            borderRadius: '12px',
            padding: '5px 12px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            cursor: 'pointer',
            border: '1.5px solid var(--border)',
            userSelect: 'none',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#f1f5f9';
            e.currentTarget.style.borderColor = 'var(--border-strong)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = '#f8fafc';
            e.currentTarget.style.borderColor = 'var(--border)';
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '8.5px', textTransform: 'uppercase', color: 'var(--muted)', letterSpacing: '0.5px', fontWeight: 800 }}>Token Digital</span>
            <span style={{ fontFamily: "'Sora', monospace", fontSize: '13px', fontWeight: 850, letterSpacing: '1.5px', color: 'var(--coral)' }}>{tokenCode}</span>
          </div>
          <div style={{ position: 'relative', width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="20" height="20" viewBox="0 0 36 36" style={{ transform: 'rotate(-90deg)' }}>
              <circle
                cx="18"
                cy="18"
                r="15.9155"
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="4"
              />
              <circle
                cx="18"
                cy="18"
                r="15.9155"
                fill="none"
                stroke="var(--coral)"
                strokeWidth="4"
                strokeDasharray={`${(tokenTimeLeft / 30) * 100}, 100`}
                style={{ transition: 'stroke-dasharray 0.3s ease' }}
              />
            </svg>
            <span style={{ position: 'absolute', fontSize: '8.5px', fontWeight: 900, color: 'var(--ink)' }}>{tokenTimeLeft}</span>
          </div>
        </div>

        {/* Botón QR */}
        <button
          onClick={() => navigate('/app/qr')}
          style={{
            background: '#ffffff',
            border: '1.5px solid var(--border)',
            borderRadius: '11px',
            padding: '9px 15px',
            fontWeight: 700,
            fontSize: '13.5px',
            color: 'var(--ink)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '7px',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'var(--coral)';
            e.currentTarget.style.color = 'var(--coral)';
            e.currentTarget.style.background = 'rgba(227, 6, 19, 0.02)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'var(--border)';
            e.currentTarget.style.color = 'var(--ink)';
            e.currentTarget.style.background = '#ffffff';
          }}
        >
          ▦ Pagar con QR
        </button>

        {/* Campana Notificaciones */}
        <div ref={panelRef} style={{ position: 'relative' }}>
          <div
            onClick={toggleNotifs}
            role="button"
            aria-label="Notificaciones"
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: '#ffffff',
              border: '1.5px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              fontSize: '16px',
              position: 'relative',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'var(--border-strong)';
              e.currentTarget.style.background = '#f8fafc';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--border)';
              e.currentTarget.style.background = '#ffffff';
            }}
          >
            🔔
            {unread > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: '-5px',
                  right: '-5px',
                  minWidth: '18px',
                  height: '18px',
                  borderRadius: '999px',
                  background: 'var(--coral)',
                  color: '#fff',
                  fontSize: '11px',
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0 4px',
                }}
              >
                {unread}
              </span>
            )}
          </div>
          {notifOpen && (
            <div
              style={{
                position: 'absolute',
                top: '50px',
                right: 0,
                width: '330px',
                background: '#ffffff',
                borderRadius: '16px',
                border: '1px solid var(--border)',
                boxShadow: '0 12px 30px rgba(0,0,0,0.1)',
                padding: '16px',
                animation: 'kin .2s ease',
                zIndex: 30,
              }}
            >
              <div style={{ fontWeight: 800, fontSize: '15px', marginBottom: '10px', color: 'var(--ink)' }}>Notificaciones</div>
              {state.notifs.length === 0 && <div style={{ fontSize: '13.5px', color: 'var(--muted)', padding: '10px 0' }}>No tenés notificaciones.</div>}
              {state.notifs.slice(0, 8).map((n, i) => (
                <div key={n.id} style={{ display: 'flex', gap: '10px', padding: '10px 0', borderBottom: i < Math.min(state.notifs.length, 8) - 1 ? '1px solid var(--border)' : 'none' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: n.read ? '#cbd5e1' : 'var(--coral)', marginTop: '6px', flex: 'none' }} />
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--ink-soft)', lineHeight: 1.45 }}>{n.text}</div>
                    <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '2px' }}>{fmtWhen(n.ts)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Perfil del Cliente */}
        <div onClick={() => navigate('/app/perfil')} style={{ display: 'flex', alignItems: 'center', gap: '9px', cursor: 'pointer' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: 'var(--coral)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '14px',
              boxShadow: '0 2px 4px rgba(227, 6, 19, 0.15)'
            }}
          >
            {state.profile.inicial}
          </div>
          <div className="k-username" style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontWeight: 800, fontSize: '13px', color: 'var(--ink)', lineHeight: 1.1, textTransform: 'uppercase' }}>
              {state.profile.nombre.split(' ').slice(0, 2).join(' ')}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 600 }}>
              {state.profile.nivel}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
