import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBank } from '../context/BankContext';
import { useToast } from '../context/ToastContext';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useBank();
  const { showToast } = useToast();
  const [docType, setDocType] = useState('CI');
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [bioScanning, setBioScanning] = useState(false);

  const goHome = () => {
    navigate('/');
    window.scrollTo(0, 0);
  };

  const [submitting, setSubmitting] = useState(false);

  const doLogin = async () => {
    const userVal = loginUser.trim();
    if (!userVal) {
      showToast('Por favor, ingresá tu documento o usuario', 'error');
      return;
    }

    // Dynamic Regex validation
    if (docType === 'CI') {
      const ciRegex = /^\d{1,7}$|^\d{1,3}(\.\d{3})*$/;
      if (!ciRegex.test(userVal)) {
        showToast('Formato de C.I. inválido. Ej: 4.582.113 o 4582113', 'error');
        return;
      }
    } else if (docType === 'RUC') {
      const rucRegex = /^\d{5,9}-\d$/;
      if (!rucRegex.test(userVal)) {
        showToast('Formato de RUC inválido. Ej: 80029312-3', 'error');
        return;
      }
    } else if (docType === 'PASAPORTE') {
      const pasaporteRegex = /^[a-zA-Z0-9]{6,12}$/;
      if (!pasaporteRegex.test(userVal)) {
        showToast('Formato de Pasaporte inválido. Debe tener entre 6 y 12 caracteres alfanuméricos.', 'error');
        return;
      }
    } else if (docType === 'EXTRANJERIA') {
      const extRegex = /^[a-zA-Z0-9-]{5,15}$/;
      if (!extRegex.test(userVal)) {
        showToast('Formato de Carnet de Extranjería inválido. Debe tener entre 5 y 15 caracteres.', 'error');
        return;
      }
    }

    if (loginPass.length < 4) {
      showToast('Ingresá tu contraseña (mín. 4 caracteres)', 'error');
      return;
    }
    setSubmitting(true);
    const res = await login({ identifier: userVal, password: loginPass });
    setSubmitting(false);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    navigate('/app/resumen');
    showToast('¡Bienvenido/a de nuevo!');
  };

  const doBiometria = () => {
    if (bioScanning) return;
    setBioScanning(true);
    setTimeout(async () => {
      setBioScanning(false);
      const res = await login({ identifier: loginUser.trim() || 'biometria', password: 'biometria' });
      if (!res.ok) {
        showToast(res.error, 'error');
        return;
      }
      navigate('/app/resumen');
      showToast('Identidad verificada con biometría ✓');
    }, 1400);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex' }}>
      <div className="k-loginhero" style={{ flex: 1, background: '#17121F', color: '#fff', padding: '56px 60px', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
        <div
          style={{
            position: 'absolute',
            top: '-80px',
            right: '-80px',
            width: '360px',
            height: '360px',
            borderRadius: '50%',
            background: 'radial-gradient(circle,rgba(255,90,54,.5),transparent 70%)',
            filter: 'blur(20px)',
          }}
        />
        <div onClick={goHome} style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', position: 'relative', zIndex: 2 }}>
          <div style={{ width: '34px', height: '34px', borderRadius: '11px', background: '#FF5A36', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: '#fff' }} />
          </div>
          <span style={{ fontFamily: "'Sora'", fontWeight: 800, fontSize: '22px' }}>Kuara</span>
        </div>
        <div style={{ marginTop: 'auto', position: 'relative', zIndex: 2 }}>
          <div style={{ fontFamily: "'Sora'", fontSize: '44px', fontWeight: 800, lineHeight: 1.08, letterSpacing: '-.02em', maxWidth: '440px' }}>
            Tu banco,
            <br />
            abierto las 24 horas.
          </div>
          <p style={{ color: 'rgba(255,255,255,.6)', fontSize: '16px', lineHeight: 1.6, maxWidth: '420px', marginTop: '18px' }}>
            Transferí, pagá servicios, invertí y gestioná tus tarjetas desde un solo lugar. Con seguridad de nivel bancario.
          </p>
          <div style={{ display: 'flex', gap: '26px', marginTop: '36px' }}>
            <div>
              <div style={{ fontFamily: "'Sora'", fontSize: '26px', fontWeight: 800, color: '#FF5A36' }}>+1,2M</div>
              <div style={{ fontSize: '13px', color: 'rgba(255,255,255,.5)' }}>clientes activos</div>
            </div>
            <div>
              <div style={{ fontFamily: "'Sora'", fontSize: '26px', fontWeight: 800, color: '#FF5A36' }}>4.9★</div>
              <div style={{ fontSize: '13px', color: 'rgba(255,255,255,.5)' }}>en las tiendas</div>
            </div>
            <div>
              <div style={{ fontFamily: "'Sora'", fontSize: '26px', fontWeight: 800, color: '#FF5A36' }}>₲ 0</div>
              <div style={{ fontSize: '13px', color: 'rgba(255,255,255,.5)' }}>de mantenimiento</div>
            </div>
          </div>
        </div>
      </div>
      <div className="k-loginform" style={{ width: '520px', maxWidth: '46%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px' }}>
        <div style={{ width: '100%', maxWidth: '360px' }}>
          <div style={{ fontFamily: "'Sora'", fontSize: '28px', fontWeight: 800, letterSpacing: '-.01em' }}>Ingresá a tu cuenta</div>
          <p style={{ color: '#6B6473', fontSize: '14.5px', margin: '8px 0 30px' }}>Bienvenida de nuevo a Kuara.</p>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '14px', flexDirection: 'column' }}>
            <label style={{ fontSize: '13px', fontWeight: 700, color: '#3a3342' }}>Tipo de Documento</label>
            <select
              value={docType}
              onChange={(e) => {
                setDocType(e.target.value);
                setLoginUser('');
              }}
              style={{
                width: '100%',
                padding: '12px 14px',
                border: '1.5px solid rgba(23,18,31,.14)',
                borderRadius: '12px',
                fontSize: '14px',
                fontWeight: 600,
                background: '#fff',
                color: '#17121F'
              }}
            >
              <option value="CI">Cédula de Identidad (C.I.)</option>
              <option value="RUC">RUC (Registro Único de Contribuyentes)</option>
              <option value="PASAPORTE">Pasaporte</option>
              <option value="EXTRANJERIA">Carnet de Extranjería</option>
            </select>
          </div>

          <label style={{ fontSize: '13px', fontWeight: 700, color: '#3a3342' }}>Número de Documento</label>
          <input
            value={loginUser}
            onChange={(e) => setLoginUser(e.target.value)}
            placeholder={
              docType === 'CI' ? '4.582.113' :
              docType === 'RUC' ? '80029312-3' :
              docType === 'PASAPORTE' ? 'N12345678' :
              'E-1234567'
            }
            style={{ width: '100%', margin: '7px 0 18px', padding: '14px 16px', border: '1.5px solid rgba(23,18,31,.14)', borderRadius: '12px', fontSize: '15px', background: '#fff' }}
          />
          <label style={{ fontSize: '13px', fontWeight: 700, color: '#3a3342' }}>Contraseña</label>
          <input
            value={loginPass}
            onChange={(e) => setLoginPass(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && doLogin()}
            type="password"
            placeholder="••••••••"
            style={{ width: '100%', margin: '7px 0 8px', padding: '14px 16px', border: '1.5px solid rgba(23,18,31,.14)', borderRadius: '12px', fontSize: '15px', background: '#fff' }}
          />
          <div style={{ textAlign: 'right', marginBottom: '20px' }}>
            <span onClick={() => showToast('Te enviamos un enlace de recuperación a tu correo')} style={{ fontSize: '13px', fontWeight: 600, color: '#E8482A', cursor: 'pointer' }}>
              ¿Olvidaste tu clave?
            </span>
          </div>
          <button
            onClick={doLogin}
            disabled={submitting}
            style={{ width: '100%', background: '#FF5A36', border: 'none', cursor: submitting ? 'default' : 'pointer', opacity: submitting ? 0.7 : 1, color: '#fff', fontSize: '15.5px', fontWeight: 700, padding: '15px', borderRadius: '12px', boxShadow: '0 10px 24px rgba(255,90,54,.32)' }}
          >
            {submitting ? 'Ingresando…' : 'Ingresar'}
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '22px 0', color: '#9a939f', fontSize: '13px' }}>
            <div style={{ flex: 1, height: '1px', background: 'rgba(23,18,31,.1)' }} />o
            <div style={{ flex: 1, height: '1px', background: 'rgba(23,18,31,.1)' }} />
          </div>
          <button
            onClick={doBiometria}
            style={{ width: '100%', background: '#fff', border: '1.5px solid rgba(23,18,31,.14)', cursor: 'pointer', color: '#17121F', fontSize: '14.5px', fontWeight: 700, padding: '13px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
          >
            {bioScanning ? (
              <>
                <span style={{ width: '16px', height: '16px', border: '2.5px solid rgba(23,18,31,.15)', borderTopColor: '#FF5A36', borderRadius: '50%', animation: 'kspin .7s linear infinite', display: 'inline-block' }} />
                Verificando identidad…
              </>
            ) : (
              'Ingresar con biometría'
            )}
          </button>
          <p style={{ textAlign: 'center', fontSize: '13.5px', color: '#6B6473', marginTop: '26px' }}>
            ¿Todavía no tenés cuenta?{' '}
            <span onClick={() => navigate('/registro')} style={{ fontWeight: 700, color: '#E8482A', cursor: 'pointer' }}>
              Abrila en 5 minutos
            </span>
          </p>
          <p onClick={goHome} style={{ textAlign: 'center', fontSize: '13px', color: '#9a939f', marginTop: '18px', cursor: 'pointer' }}>
            ← Volver al sitio
          </p>
        </div>
      </div>
    </div>
  );
}
