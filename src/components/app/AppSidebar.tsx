import { useLocation, useNavigate } from 'react-router-dom';
import { appNavList } from '../../data/mockData';
import { useBank } from '../../context/BankContext';

export default function AppSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { state } = useBank();

  const lastLogin = state.sessionLogs && state.sessionLogs.length >= 2
    ? state.sessionLogs[state.sessionLogs.length - 2]
    : (state.sessionLogs && state.sessionLogs[0]) || '10/07/2026 09:15:33';

  return (
    <aside
      className="k-sidebar"
      style={{
        width: '260px',
        flex: 'none',
        background: '#ffffff',
        borderRight: '1px solid var(--border)',
        color: 'var(--ink)',
        padding: '24px 16px',
        display: 'flex',
        flexDirection: 'column',
        position: 'sticky',
        top: 0,
        height: '100vh',
        zIndex: 10,
      }}
    >
      <div 
        onClick={() => navigate('/app/resumen')}
        style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          padding: '6px 12px 28px', 
          cursor: 'pointer',
          userSelect: 'none'
        }}
      >
        <span style={{ 
          fontFamily: "'Sora', sans-serif", 
          fontWeight: 950, 
          fontSize: '27px', 
          color: 'var(--coral)', 
          letterSpacing: '1.5px', 
          lineHeight: '1' 
        }}>KUARA</span>
        <span style={{ 
          fontSize: '10px', 
          color: 'var(--muted)', 
          fontWeight: 800, 
          letterSpacing: '0.8px', 
          marginTop: '4px',
          textTransform: 'uppercase'
        }}>fusión sudameris</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {appNavList.map(([label, path, icon]) => {
          const active = location.pathname === path;
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                width: '100%',
                textAlign: 'left',
                background: active ? 'rgba(227, 6, 19, 0.05)' : 'transparent',
                border: 'none',
                borderLeft: active ? '4px solid var(--coral)' : '4px solid transparent',
                cursor: 'pointer',
                color: active ? 'var(--coral)' : 'var(--ink-soft)',
                fontWeight: active ? 800 : 600,
                fontSize: '14px',
                padding: '11px 12px',
                borderRadius: '0 8px 8px 0',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                if (!active) {
                  e.currentTarget.style.background = 'rgba(0,0,0,0.02)';
                  e.currentTarget.style.color = 'var(--ink)';
                }
              }}
              onMouseLeave={(e) => {
                if (!active) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = 'var(--ink-soft)';
                }
              }}
            >
              <span style={{ 
                width: '20px', 
                textAlign: 'center', 
                fontSize: '15px',
                color: active ? 'var(--coral)' : 'var(--muted)' 
              }}>{icon}</span>
              {label}
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ 
          background: 'rgba(227, 6, 19, 0.03)', 
          border: '1px solid rgba(227, 6, 19, 0.08)',
          borderRadius: '14px', 
          padding: '16px' 
        }}>
          <div style={{ fontWeight: 800, fontSize: '13.5px', color: 'var(--coral)' }}>Sudameris Club 🎁</div>
          <div style={{ fontSize: '12px', color: 'var(--ink-soft)', margin: '4px 0 12px', lineHeight: 1.4 }}>
            Accedé a beneficios exclusivos y cashback en tus marcas favoritas.
          </div>
          <button
            onClick={() => navigate('/beneficios')}
            style={{ 
              width: '100%', 
              background: 'var(--coral)', 
              border: 'none', 
              color: '#fff', 
              fontWeight: 700, 
              fontSize: '12.5px', 
              padding: '9px', 
              borderRadius: '9px', 
              cursor: 'pointer',
              boxShadow: '0 2px 4px rgba(227, 6, 19, 0.15)'
            }}
          >
            Ver catálogo
          </button>
        </div>

        <button
          onClick={() => navigate('/admin')}
          style={{
            width: '100%',
            background: 'transparent',
            border: '1px dashed var(--border-strong)',
            color: 'var(--muted)',
            fontWeight: 700,
            fontSize: '11px',
            padding: '8px',
            borderRadius: '9px',
            cursor: 'pointer',
            textAlign: 'center',
            transition: 'all 0.2s',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'var(--coral)';
            e.currentTarget.style.borderColor = 'var(--coral)';
            e.currentTarget.style.background = 'rgba(227,6,19,0.02)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'var(--muted)';
            e.currentTarget.style.borderColor = 'var(--border-strong)';
            e.currentTarget.style.background = 'transparent';
          }}
        >
          🔒 Portal de Gestión (Staff)
        </button>

        {/* Sello de Seguridad de Acceso */}
        <div style={{
          background: 'rgba(16, 185, 129, 0.04)',
          border: '1.5px solid rgba(16, 185, 129, 0.15)',
          borderRadius: '12px',
          padding: '10px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '2px',
          marginTop: '6px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <span style={{ fontSize: '7.5px', background: '#10b981', color: '#fff', padding: '1px 4px', borderRadius: '4px', fontWeight: 900 }}>OK</span>
            <span style={{ fontSize: '9px', fontWeight: 800, color: '#047857', letterSpacing: '0.4px' }}>ACCESO SEGURO</span>
          </div>
          <span style={{ fontSize: '10px', color: 'var(--muted)', marginTop: '4px' }}>Último ingreso:</span>
          <span style={{ fontSize: '10.5px', fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", color: 'var(--ink)' }}>
            {lastLogin}
          </span>
        </div>

        {/* Versionado del Sistema */}
        <div style={{ fontSize: '10px', color: 'var(--muted)', textAlign: 'center', marginTop: '4px', fontWeight: 600 }}>
          Kuara Banco Web v2.0.33
        </div>
      </div>
    </aside>
  );
}
