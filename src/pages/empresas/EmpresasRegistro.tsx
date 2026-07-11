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

export default function EmpresasRegistro() {
  const navigate = useNavigate();
  const { register, isRemote } = useBank();
  const { showToast } = useToast();

  const [razonSocial, setRazonSocial] = useState('');
  const [ruc, setRuc] = useState('');
  const [representante, setRepresentante] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (razonSocial.trim().length < 3) return showToast('Ingresá la razón social', 'error');
    if (ruc.trim().length < 5) return showToast('Ingresá un RUC válido', 'error');
    if (representante.trim().length < 3) return showToast('Ingresá el nombre del representante legal', 'error');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return showToast('Ingresá un email válido', 'error');
    if (isRemote && password.length < 8) return showToast('La contraseña debe tener al menos 8 caracteres', 'error');
    if (password !== password2) return showToast('Las contraseñas no coinciden', 'error');

    setSubmitting(true);
    const res = await register({
      nombre: representante.trim(),
      doc: ruc.trim(),
      email: email.trim(),
      password,
      tipoCuenta: 'empresa',
      razonSocial: razonSocial.trim(),
      ruc: ruc.trim(),
    });
    setSubmitting(false);
    if (!res.ok) return showToast(res.error, 'error');
    navigate('/empresas/app');
    showToast('¡Cuenta empresarial creada con éxito!');
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0b0f19', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', color: '#fff', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <div style={{ width: '100%', maxWidth: '460px', background: '#111827', border: '1px solid #1f2937', borderRadius: '22px', padding: '40px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px', cursor: 'pointer' }} onClick={() => navigate('/empresas')}>
          <div style={{ width: '30px', height: '30px', borderRadius: '10px', background: '#3B82F6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#fff' }} />
          </div>
          <span style={{ fontFamily: "'Sora'", fontWeight: 800, fontSize: '18px' }}>Kuara Empresas</span>
        </div>
        <div style={{ fontFamily: "'Sora'", fontSize: '24px', fontWeight: 800 }}>Abrí tu cuenta empresa</div>
        <p style={{ color: '#94a3b8', fontSize: '14px', margin: '6px 0 24px' }}>
          Es una cuenta distinta a la personal: se maneja con RUC, no con cédula.
        </p>

        <label style={labelStyle}>Razón social</label>
        <input style={inputStyle} value={razonSocial} onChange={(e) => setRazonSocial(e.target.value)} placeholder="Ej: Distribuidora del Este S.A." />
        <label style={labelStyle}>RUC</label>
        <input style={inputStyle} value={ruc} onChange={(e) => setRuc(e.target.value)} placeholder="80029312-3" />
        <label style={labelStyle}>Representante legal</label>
        <input style={inputStyle} value={representante} onChange={(e) => setRepresentante(e.target.value)} placeholder="Nombre completo" />
        <label style={labelStyle}>Email de la empresa</label>
        <input style={inputStyle} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="contacto@empresa.com" />
        <label style={labelStyle}>Contraseña</label>
        <input style={inputStyle} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
        <label style={labelStyle}>Repetir contraseña</label>
        <input style={inputStyle} type="password" value={password2} onChange={(e) => setPassword2(e.target.value)} placeholder="••••••••" />

        <button
          onClick={submit}
          disabled={submitting}
          style={{ width: '100%', background: '#3B82F6', border: 'none', color: '#fff', fontWeight: 700, fontSize: '15px', padding: '14px', borderRadius: '11px', cursor: submitting ? 'default' : 'pointer', opacity: submitting ? 0.7 : 1, marginTop: '8px' }}
        >
          {submitting ? 'Creando cuenta…' : 'Crear cuenta empresa'}
        </button>
        <p onClick={() => navigate('/empresas/ingresar')} style={{ textAlign: 'center', fontSize: '13.5px', color: '#94a3b8', marginTop: '20px', cursor: 'pointer' }}>
          Ya tengo cuenta, quiero <span style={{ fontWeight: 700, color: '#60a5fa' }}>ingresar</span>
        </p>
      </div>
    </div>
  );
}
