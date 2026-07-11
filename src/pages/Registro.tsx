import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBank } from '../context/BankContext';
import { useToast } from '../context/ToastContext';

export default function Registro() {
  const navigate = useNavigate();
  const { register, isRemote } = useBank();
  const { showToast } = useToast();

  const [nombre, setNombre] = useState('');
  const [doc, setDoc] = useState('');
  const [email, setEmail] = useState('');
  const [tel, setTel] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const inputStyle = {
    width: '100%',
    margin: '7px 0 18px',
    padding: '14px 16px',
    border: '1.5px solid rgba(23,18,31,.14)',
    borderRadius: '12px',
    fontSize: '15px',
    background: '#fff',
  } as const;
  const labelStyle = { fontSize: '13px', fontWeight: 700, color: '#3a3342' } as const;

  const submit = async () => {
    if (nombre.trim().length < 3) return showToast('Ingresá tu nombre completo', 'error');
    if (doc.trim().length < 5) return showToast('Ingresá un número de documento válido', 'error');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return showToast('Ingresá un email válido', 'error');
    if (isRemote && password.length < 8) return showToast('La contraseña debe tener al menos 8 caracteres', 'error');
    if (password !== password2) return showToast('Las contraseñas no coinciden', 'error');

    setSubmitting(true);
    const res = await register({ nombre: nombre.trim(), doc: doc.trim(), email: email.trim(), password, tel: tel.trim() || undefined });
    setSubmitting(false);
    if (!res.ok) return showToast(res.error, 'error');
    navigate('/app/resumen');
    showToast('¡Cuenta creada! Bienvenido/a a Kuara.');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#FDF6F1', padding: '40px 20px' }}>
      <div style={{ width: '100%', maxWidth: '420px', background: '#fff', borderRadius: '20px', padding: '40px', boxShadow: '0 20px 50px rgba(23,18,31,.08)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px', cursor: 'pointer' }} onClick={() => navigate('/')}>
          <div style={{ width: '30px', height: '30px', borderRadius: '10px', background: '#FF5A36', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#fff' }} />
          </div>
          <span style={{ fontFamily: "'Sora'", fontWeight: 800, fontSize: '18px' }}>Kuara</span>
        </div>
        <div style={{ fontFamily: "'Sora'", fontSize: '24px', fontWeight: 800 }}>Abrí tu cuenta</div>
        <p style={{ color: '#6B6473', fontSize: '14px', margin: '6px 0 24px' }}>
          {isRemote ? 'Creamos tu cuenta real en la base de datos, con contraseña cifrada.' : 'Modo demo: no se envía a ningún servidor.'}
        </p>

        <label style={labelStyle}>Nombre completo</label>
        <input style={inputStyle} value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Ej: María López" />
        <label style={labelStyle}>Número de documento</label>
        <input style={inputStyle} value={doc} onChange={(e) => setDoc(e.target.value)} placeholder="4.582.113" />
        <label style={labelStyle}>Email</label>
        <input style={inputStyle} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vos@email.com" />
        <label style={labelStyle}>Teléfono (opcional)</label>
        <input style={inputStyle} value={tel} onChange={(e) => setTel(e.target.value)} placeholder="+595 981 000 000" />
        <label style={labelStyle}>Contraseña</label>
        <input style={inputStyle} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
        <label style={labelStyle}>Repetir contraseña</label>
        <input style={inputStyle} type="password" value={password2} onChange={(e) => setPassword2(e.target.value)} placeholder="••••••••" />

        <button
          onClick={submit}
          disabled={submitting}
          style={{
            width: '100%',
            background: '#FF5A36',
            border: 'none',
            cursor: submitting ? 'default' : 'pointer',
            opacity: submitting ? 0.7 : 1,
            color: '#fff',
            fontSize: '15.5px',
            fontWeight: 700,
            padding: '15px',
            borderRadius: '12px',
            marginTop: '8px',
          }}
        >
          {submitting ? 'Creando cuenta…' : 'Crear cuenta'}
        </button>
        <p onClick={() => navigate('/login')} style={{ textAlign: 'center', fontSize: '13.5px', color: '#6B6473', marginTop: '20px', cursor: 'pointer' }}>
          Ya tengo cuenta, quiero <span style={{ fontWeight: 700, color: '#E8482A' }}>ingresar</span>
        </p>
      </div>
    </div>
  );
}
