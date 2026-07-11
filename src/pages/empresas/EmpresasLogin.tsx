import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBank } from '../../context/BankContext';
import { useToast } from '../../context/ToastContext';

const inputStyle = {
  width: '100%',
  margin: '7px 0 18px',
  padding: '13px 15px',
  background: 'rgba(255,255,255,0.06)',
  border: '1.5px solid rgba(255,255,255,0.12)',
  borderRadius: '11px',
  fontSize: '14.5px',
  color: '#fff',
} as const;
const labelStyle = { fontSize: '13px', fontWeight: 700, color: '#94a3b8' } as const;

export default function EmpresasLogin() {
  const navigate = useNavigate();
  const { login } = useBank();
  const { showToast } = useToast();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const doLogin = async () => {
    if (!identifier.trim() || password.length < 4) {
      showToast('Completá RUC/email y contraseña', 'error');
      return;
    }
    setSubmitting(true);
    const res = await login({ identifier: identifier.trim(), password });
    setSubmitting(false);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    navigate('/empresas/app');
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0b0f19', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', color: '#fff', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <div style={{ width: '100%', maxWidth: '420px', background: '#111827', border: '1px solid #1f2937', borderRadius: '22px', padding: '40px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '28px', cursor: 'pointer' }} onClick={() => navigate('/empresas')}>
          <div style={{ width: '32px', height: '32px', borderRadius: '10px', background: '#3B82F6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: '13px', height: '13px', borderRadius: '50%', background: '#fff' }} />
          </div>
          <span style={{ fontFamily: "'Sora'", fontWeight: 800, fontSize: '18px' }}>Kuara Empresas</span>
        </div>
        <div style={{ fontFamily: "'Sora'", fontSize: '24px', fontWeight: 800, marginBottom: '6px' }}>Banca empresarial</div>
        <p style={{ color: '#94a3b8', fontSize: '14px', margin: '0 0 26px' }}>Distinto de tu cuenta personal — iniciá sesión con las credenciales de tu empresa.</p>

        <label style={labelStyle}>RUC o email de la empresa</label>
        <input value={identifier} onChange={(e) => setIdentifier(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && doLogin()} placeholder="80029312-3" style={inputStyle} />
        <label style={labelStyle}>Contraseña</label>
        <input value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && doLogin()} type="password" placeholder="••••••••" style={inputStyle} />

        <button
          onClick={doLogin}
          disabled={submitting}
          style={{ width: '100%', background: '#3B82F6', border: 'none', color: '#fff', fontWeight: 700, fontSize: '15px', padding: '14px', borderRadius: '11px', cursor: submitting ? 'default' : 'pointer', opacity: submitting ? 0.7 : 1, marginTop: '8px' }}
        >
          {submitting ? 'Ingresando…' : 'Ingresar'}
        </button>

        <p style={{ textAlign: 'center', fontSize: '13.5px', color: '#94a3b8', marginTop: '24px' }}>
          ¿Todavía no tenés cuenta empresa?{' '}
          <span onClick={() => navigate('/empresas/registro')} style={{ fontWeight: 700, color: '#60a5fa', cursor: 'pointer' }}>
            Abrila acá
          </span>
        </p>
        <p onClick={() => navigate('/')} style={{ textAlign: 'center', fontSize: '13px', color: '#64748b', marginTop: '14px', cursor: 'pointer' }}>
          ← Volver al sitio
        </p>
      </div>
    </div>
  );
}
