import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBank } from '../context/BankContext';
import { useToast } from '../context/ToastContext';
import { fmt } from '../lib/format';

export default function AdminPortal() {
  const navigate = useNavigate();
  const { state, resolveAdminRequest } = useBank();
  const { showToast } = useToast();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('kuara-staff-session') === 'active';
  });

  const [activeTab, setActiveTab] = useState<'pending' | 'processed'>('pending');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim().toLowerCase() === 'admin' && password === 'admin') {
      setIsLoggedIn(true);
      localStorage.setItem('kuara-staff-session', 'active');
      showToast('Sesión de funcionario iniciada con éxito');
    } else {
      showToast('Credenciales incorrectas (Sugerencia: admin / admin)');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem('kuara-staff-session');
    showToast('Sesión de funcionario cerrada');
  };

  const pendingRequests = state.adminRequests.filter((r) => r.estado === 'Pendiente');
  const processedRequests = state.adminRequests.filter((r) => r.estado !== 'Pendiente');

  const handleAction = (id: string, action: 'Aprobado' | 'Rechazado') => {
    resolveAdminRequest(id, action);
    showToast(`Solicitud ${action.toLowerCase()} con éxito`);
  };

  if (!isLoggedIn) {
    return (
      <div
        style={{
          minHeight: '100vh',
          background: 'radial-gradient(circle at top right, #1e1b4b, #0f172a)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
          color: '#fff',
          fontFamily: "'Plus Jakarta Sans', sans-serif",
        }}
      >
        <div
          style={{
            background: 'rgba(30, 41, 59, 0.7)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '24px',
            padding: '40px',
            width: '100%',
            maxWidth: '440px',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '16px',
                background: '#FF5A36',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px',
                fontSize: '28px',
                fontWeight: 800,
                boxShadow: '0 8px 24px rgba(255, 90, 54, 0.3)',
              }}
            >
              K
            </div>
            <h1 style={{ fontFamily: "'Sora'", fontSize: '24px', fontWeight: 800, margin: '0 0 8px 0' }}>Portal Staff</h1>
            <p style={{ color: '#94a3b8', fontSize: '14px', margin: 0 }}>
              Acceso exclusivo para funcionarios y directivos de Kuara Banco
            </p>
          </div>

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <label htmlFor="staff-user" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#94a3b8', marginBottom: '6px' }}>
                Usuario Funcionario
              </label>
              <input
                id="staff-user"
                type="text"
                placeholder="Ingresá admin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={{
                  width: '100%',
                  background: 'rgba(15, 23, 42, 0.6)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '12px',
                  padding: '12px 16px',
                  color: '#fff',
                  fontSize: '14.5px',
                }}
                required
              />
            </div>

            <div>
              <label htmlFor="staff-pass" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#94a3b8', marginBottom: '6px' }}>
                Contraseña de Seguridad
              </label>
              <input
                id="staff-pass"
                type="password"
                placeholder="Ingresá admin"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  width: '100%',
                  background: 'rgba(15, 23, 42, 0.6)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '12px',
                  padding: '12px 16px',
                  color: '#fff',
                  fontSize: '14.5px',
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
                borderRadius: '12px',
                padding: '14px',
                fontSize: '15px',
                fontWeight: 700,
                cursor: 'pointer',
                marginTop: '10px',
                transition: 'background-color 0.2s',
              }}
            >
              Ingresar al Backoffice
            </button>
          </form>

          <div
            onClick={() => navigate('/')}
            style={{
              textAlign: 'center',
              marginTop: '24px',
              fontSize: '13.5px',
              color: '#94a3b8',
              cursor: 'pointer',
              textDecoration: 'underline',
            }}
          >
            Volver a la Web Pública
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#0b0f19',
        color: '#f1f5f9',
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header */}
      <header
        style={{
          background: '#111827',
          borderBottom: '1px solid #1f2937',
          padding: '16px 32px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#FF5A36', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: 800 }}>
            K
          </div>
          <div>
            <span style={{ fontFamily: "'Sora'", fontWeight: 800, fontSize: '18px', color: '#fff' }}>Kuara Backoffice</span>
            <span style={{ fontSize: '11px', background: '#1e293b', color: '#94a3b8', padding: '2px 8px', borderRadius: '6px', marginLeft: '10px', fontWeight: 700 }}>
              STAFF AUTORIZADO
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={() => navigate('/app/resumen')}
            style={{
              background: '#1f2937',
              border: '1px solid #374151',
              color: '#fff',
              padding: '8px 16px',
              borderRadius: '10px',
              fontSize: '13.5px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Ir a Homebanking Cliente
          </button>
          <button
            onClick={handleLogout}
            style={{
              background: '#dc2626',
              border: 'none',
              color: '#fff',
              padding: '8px 16px',
              borderRadius: '10px',
              fontSize: '13.5px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Cerrar Sesión
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ flex: 1, padding: '32px', maxWidth: '1200px', width: '100%', margin: '0 auto' }}>
        {/* Statistics Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '32px' }}>
          <div style={{ background: '#111827', border: '1px solid #1f2937', borderRadius: '18px', padding: '24px' }}>
            <div style={{ color: '#94a3b8', fontSize: '13.5px', fontWeight: 600 }}>Solicitudes Pendientes</div>
            <div style={{ fontSize: '32px', fontWeight: 800, color: '#f59e0b', margin: '8px 0 0' }}>{pendingRequests.length}</div>
          </div>
          <div style={{ background: '#111827', border: '1px solid #1f2937', borderRadius: '18px', padding: '24px' }}>
            <div style={{ color: '#94a3b8', fontSize: '13.5px', fontWeight: 600 }}>Solicitudes Procesadas</div>
            <div style={{ fontSize: '32px', fontWeight: 800, color: '#10b981', margin: '8px 0 0' }}>{processedRequests.length}</div>
          </div>
          <div style={{ background: '#111827', border: '1px solid #1f2937', borderRadius: '18px', padding: '24px' }}>
            <div style={{ color: '#94a3b8', fontSize: '13.5px', fontWeight: 600 }}>Tasa de Aprobación</div>
            <div style={{ fontSize: '32px', fontWeight: 800, color: '#3b82f6', margin: '8px 0 0' }}>
              {processedRequests.length > 0
                ? `${Math.round((processedRequests.filter((r) => r.estado === 'Aprobado').length / processedRequests.length) * 100)}%`
                : '100%'}
            </div>
          </div>
        </div>

        {/* Workspace Card */}
        <div style={{ background: '#111827', border: '1px solid #1f2937', borderRadius: '22px', overflow: 'hidden' }}>
          {/* Tabs */}
          <div style={{ display: 'flex', borderBottom: '1px solid #1f2937', background: '#161e2e', padding: '0 16px' }}>
            <button
              onClick={() => setActiveTab('pending')}
              style={{
                background: 'none',
                border: 'none',
                borderBottom: activeTab === 'pending' ? '3px solid #FF5A36' : '3px solid transparent',
                color: activeTab === 'pending' ? '#fff' : '#94a3b8',
                padding: '16px 24px',
                fontSize: '14.5px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Bandeja de Entrada ({pendingRequests.length})
            </button>
            <button
              onClick={() => setActiveTab('processed')}
              style={{
                background: 'none',
                border: 'none',
                borderBottom: activeTab === 'processed' ? '3px solid #FF5A36' : '3px solid transparent',
                color: activeTab === 'processed' ? '#fff' : '#94a3b8',
                padding: '16px 24px',
                fontSize: '14.5px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Historial de Decisiones ({processedRequests.length})
            </button>
          </div>

          {/* List Table */}
          <div style={{ padding: '24px' }}>
            {activeTab === 'pending' ? (
              pendingRequests.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '48px 0', color: '#94a3b8' }}>
                  <span style={{ fontSize: '32px' }}>☕</span>
                  <div style={{ marginTop: '12px', fontWeight: 600 }}>¡Bandeja vacía! No hay solicitudes pendientes.</div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {pendingRequests.map((req) => (
                    <div
                      key={req.id}
                      style={{
                        background: '#1f2937',
                        borderRadius: '16px',
                        border: '1px solid #374151',
                        padding: '20px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '14px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                        <div>
                          <span style={{ fontSize: '11px', fontWeight: 800, background: '#FF5A36', color: '#fff', padding: '3px 8px', borderRadius: '6px', marginRight: '8px' }}>
                            {req.tipo.toUpperCase()}
                          </span>
                          <span style={{ fontSize: '13px', color: '#94a3b8' }}>Solicitado por</span>
                          <strong style={{ fontSize: '14.5px', marginLeft: '6px', color: '#fff' }}>{req.clientName}</strong>
                        </div>
                        <span style={{ fontSize: '12.5px', color: '#94a3b8' }}>{new Date(req.fecha).toLocaleString()}</span>
                      </div>

                      <div style={{ background: '#111827', padding: '14px', borderRadius: '10px', fontSize: '14px', color: '#cbd5e1', borderLeft: '3.5px solid #FF5A36' }}>
                        {req.detalle}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                        <div>
                          {req.monto !== undefined && (
                            <span style={{ fontSize: '13.5px', color: '#94a3b8' }}>
                              Monto implicado:{' '}
                              <strong style={{ color: '#10b981', fontSize: '16px' }}>{fmt(req.monto, 'Gs')}</strong>
                            </span>
                          )}
                          {req.cuotas !== undefined && (
                            <span style={{ fontSize: '13.5px', color: '#94a3b8', marginLeft: '12px' }}>
                              Plazo: <strong>{req.cuotas} cuotas</strong>
                            </span>
                          )}
                        </div>

                        <div style={{ display: 'flex', gap: '10px' }}>
                          <button
                            onClick={() => handleAction(req.id, 'Rechazado')}
                            style={{
                              background: 'none',
                              border: '1.5px solid #ef4444',
                              color: '#ef4444',
                              padding: '8px 16px',
                              borderRadius: '10px',
                              fontSize: '13.5px',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            ✕ Rechazar
                          </button>
                          <button
                            onClick={() => handleAction(req.id, 'Aprobado')}
                            style={{
                              background: '#10b981',
                              border: 'none',
                              color: '#fff',
                              padding: '9px 18px',
                              borderRadius: '10px',
                              fontSize: '13.5px',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            ✓ Aprobar Solicitud
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : processedRequests.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 0', color: '#94a3b8' }}>
                <div style={{ fontWeight: 600 }}>Aún no has procesado ninguna solicitud en esta sesión.</div>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #1f2937', color: '#94a3b8' }}>
                      <th style={{ padding: '12px' }}>Fecha</th>
                      <th style={{ padding: '12px' }}>Cliente</th>
                      <th style={{ padding: '12px' }}>Tipo</th>
                      <th style={{ padding: '12px' }}>Detalle</th>
                      <th style={{ padding: '12px' }}>Estado de Decisión</th>
                    </tr>
                  </thead>
                  <tbody>
                    {processedRequests.map((req) => (
                      <tr key={req.id} style={{ borderBottom: '1px solid #1f2937' }}>
                        <td style={{ padding: '12px', color: '#94a3b8' }}>{new Date(req.fecha).toLocaleDateString()}</td>
                        <td style={{ padding: '12px', fontWeight: 600 }}>{req.clientName}</td>
                        <td style={{ padding: '12px' }}>
                          <span style={{ fontSize: '11px', background: '#1e293b', color: '#94a3b8', padding: '3px 6px', borderRadius: '4px', fontWeight: 700 }}>
                            {req.tipo}
                          </span>
                        </td>
                        <td style={{ padding: '12px', color: '#cbd5e1' }}>{req.detalle}</td>
                        <td style={{ padding: '12px' }}>
                          <span
                            style={{
                              fontSize: '12px',
                              fontWeight: 700,
                              color: req.estado === 'Aprobado' ? '#10b981' : '#ef4444',
                              background: req.estado === 'Aprobado' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                              padding: '4px 10px',
                              borderRadius: '6px',
                            }}
                          >
                            {req.estado}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
