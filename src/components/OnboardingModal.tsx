import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOnboarding } from '../context/OnboardingContext';
import { useBank } from '../context/BankContext';
import { useToast } from '../context/ToastContext';

const inputStyle = {
  width: '100%',
  marginTop: '7px',
  padding: '13px 15px',
  border: '1.5px solid rgba(23,18,31,.14)',
  borderRadius: '12px',
  fontSize: '15px',
};

export default function OnboardingModal() {
  const { open, step, setStep, closeAbrir } = useOnboarding();
  const { register } = useBank();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [cedula, setCedula] = useState('');
  const [email, setEmail] = useState('');
  const [selfieOk, setSelfieOk] = useState(false);
  const [cedulaFotoOk, setCedulaFotoOk] = useState(false);
  const [pass1, setPass1] = useState('');
  const [pass2, setPass2] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;

  const next = () => {
    setError('');
    if (step === 0) {
      if (cedula.replace(/\D/g, '').length < 6) {
        setError('Ingresá tu número de cédula (mínimo 6 dígitos).');
        return;
      }
      if (!email.includes('@') || email.length < 6) {
        setError('Ingresá un correo electrónico válido.');
        return;
      }
    }
    if (step === 1 && (!selfieOk || !cedulaFotoOk)) {
      setError('Subí la selfie y la foto de tu cédula para continuar.');
      return;
    }
    if (step === 2) {
      if (pass1.length < 8) {
        setError('La contraseña debe tener al menos 8 caracteres.');
        return;
      }
      if (pass1 !== pass2) {
        setError('Las contraseñas no coinciden.');
        return;
      }
    }
    setStep(step + 1);
  };

  const titles = [
    ['Abrí tu cuenta Kuara', 'Es gratis y toma 5 minutos. Empecemos con tu documento.'],
    ['Verificá tu identidad', 'Sacate una selfie y una foto de tu cédula. Todo desde acá.'],
    ['Creá tu clave', 'Elegí una contraseña segura para tu banca web.'],
  ];
  const ctas = ['Continuar', 'Ya subí mis fotos', 'Crear cuenta'];

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        background: 'rgba(23,18,31,.55)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
      onClick={closeAbrir}
    >
      <div
        style={{ background: '#fff', borderRadius: '24px', width: '100%', maxWidth: '480px', padding: '34px', boxShadow: '0 30px 80px rgba(0,0,0,.3)', animation: 'kin .3s ease' }}
        onClick={(e) => e.stopPropagation()}
      >
        {step >= 3 ? (
          <div style={{ textAlign: 'center', padding: '12px 6px' }}>
            <div
              style={{
                width: '76px',
                height: '76px',
                borderRadius: '50%',
                background: '#159A6B',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '38px',
                margin: '0 auto 20px',
              }}
            >
              ✓
            </div>
            <h3 style={{ fontFamily: "'Sora'", fontSize: '26px', fontWeight: 800, margin: '0 0 10px' }}>¡Bienvenida a Kuara! 🎉</h3>
            <p style={{ fontSize: '15px', color: '#6B6473', lineHeight: 1.6, margin: '0 0 26px' }}>
              Tu cuenta ya está lista y tu CBU fue generado. Ya podés ingresar a la banca web.
            </p>
            <button
              onClick={async () => {
                const res = await register({
                  nombre: email.split('@')[0] || 'Cliente Kuara',
                  doc: cedula,
                  email,
                  password: pass1,
                });
                if (!res.ok) {
                  showToast(res.error, 'error');
                  return;
                }
                closeAbrir();
                navigate('/app/resumen');
                showToast('Tu cuenta Kuara ya está activa 🎉');
              }}
              style={{ width: '100%', background: '#FF5A36', border: 'none', cursor: 'pointer', color: '#fff', fontWeight: 700, fontSize: '16px', padding: '15px', borderRadius: '13px' }}
            >
              Ir a mi banca web
            </button>
          </div>
        ) : (
          <div>
            <div style={{ display: 'flex', gap: '6px', marginBottom: '22px' }}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{ flex: 1, height: '6px', borderRadius: '4px', background: i <= step ? '#FF5A36' : 'rgba(23,18,31,.1)' }} />
              ))}
            </div>
            <h3 style={{ fontFamily: "'Sora'", fontSize: '24px', fontWeight: 800, margin: '0 0 8px' }}>{titles[step][0]}</h3>
            <p style={{ fontSize: '14.5px', color: '#6B6473', lineHeight: 1.6, margin: '0 0 22px' }}>{titles[step][1]}</p>

            {step === 0 && (
              <>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 700, color: '#3a3342' }}>Cédula de identidad</label>
                  <input value={cedula} onChange={(e) => setCedula(e.target.value)} placeholder="4.582.113" inputMode="numeric" style={inputStyle} />
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 700, color: '#3a3342' }}>Correo electrónico</label>
                  <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vos@email.com" type="email" style={inputStyle} />
                </div>
              </>
            )}

            {step === 1 && (
              <div style={{ display: 'flex', gap: '14px', marginBottom: '22px' }}>
                {[
                  ['🤳', 'Selfie', selfieOk, () => setSelfieOk(true)],
                  ['🪪', 'Cédula', cedulaFotoOk, () => setCedulaFotoOk(true)],
                ].map(([icon, label, ok, onClick], i) => (
                  <div
                    key={i}
                    onClick={onClick as () => void}
                    style={{
                      flex: 1,
                      border: (ok as boolean) ? '2px solid #159A6B' : '2px dashed rgba(23,18,31,.18)',
                      background: (ok as boolean) ? 'rgba(21,154,107,.06)' : 'none',
                      borderRadius: '16px',
                      padding: '28px 10px',
                      textAlign: 'center',
                      cursor: 'pointer',
                      transition: 'border .2s, background .2s',
                    }}
                  >
                    <div style={{ fontSize: '34px', marginBottom: '8px' }}>{(ok as boolean) ? '✅' : (icon as string)}</div>
                    <div style={{ fontSize: '13.5px', fontWeight: 600, color: (ok as boolean) ? '#159A6B' : '#6B6473' }}>
                      {(ok as boolean) ? (label as string) + ' subida' : 'Subir ' + (label as string).toLowerCase()}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {step === 2 && (
              <>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 700, color: '#3a3342' }}>Contraseña</label>
                  <input value={pass1} onChange={(e) => setPass1(e.target.value)} placeholder="••••••••" type="password" style={inputStyle} />
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 700, color: '#3a3342' }}>Repetir contraseña</label>
                  <input value={pass2} onChange={(e) => setPass2(e.target.value)} placeholder="••••••••" type="password" style={inputStyle} />
                </div>
              </>
            )}

            {error && (
              <div style={{ background: 'rgba(214,69,69,.08)', color: '#D64545', fontSize: '13.5px', fontWeight: 600, padding: '11px 14px', borderRadius: '11px', marginBottom: '14px' }}>
                {error}
              </div>
            )}

            <button
              onClick={next}
              style={{ width: '100%', background: '#FF5A36', border: 'none', cursor: 'pointer', color: '#fff', fontWeight: 700, fontSize: '16px', padding: '15px', borderRadius: '13px', marginTop: '4px' }}
            >
              {ctas[step]}
            </button>
            <button
              onClick={closeAbrir}
              style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', color: '#6B6473', fontWeight: 600, fontSize: '13.5px', padding: '12px', marginTop: '4px' }}
            >
              Cancelar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
