import { useState } from 'react';
import { useBank } from '../../context/BankContext';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/ui/Modal';

const inputStyle = {
  width: '100%',
  margin: '7px 0 16px',
  padding: '13px 15px',
  border: '1.5px solid rgba(23,18,31,.14)',
  borderRadius: '12px',
  fontSize: '15px',
};

function Switch({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      style={{
        width: '42px',
        height: '24px',
        borderRadius: '999px',
        background: on ? '#159A6B' : 'rgba(23,18,31,.18)',
        position: 'relative',
        cursor: 'pointer',
        transition: 'background .2s',
        flex: 'none',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: '3px',
          left: on ? '21px' : '3px',
          width: '18px',
          height: '18px',
          borderRadius: '50%',
          background: '#fff',
          transition: 'left .2s',
          boxShadow: '0 1px 3px rgba(0,0,0,.25)',
        }}
      />
    </div>
  );
}

export default function Perfil() {
  const { state, updateProfile, logout, resetDemo } = useBank();
  const { showToast } = useToast();
  const p = state.profile;

  const [editOpen, setEditOpen] = useState(false);
  const [tel, setTel] = useState(p.tel);
  const [email, setEmail] = useState(p.email);
  const [dir, setDir] = useState(p.dir);
  const [passOpen, setPassOpen] = useState(false);
  const [pass1, setPass1] = useState('');
  const [pass2, setPass2] = useState('');
  const [resetOpen, setResetOpen] = useState(false);

  const guardarDatos = () => {
    if (!email.includes('@') || email.length < 6) {
      showToast('Ingresá un correo válido', 'error');
      return;
    }
    if (tel.trim().length < 6) {
      showToast('Ingresá un teléfono válido', 'error');
      return;
    }
    updateProfile({ tel: tel.trim(), email: email.trim(), dir: dir.trim() || 'Asunción, PY' });
    setEditOpen(false);
    showToast('Datos actualizados correctamente');
  };

  const cambiarPass = () => {
    if (pass1.length < 6) {
      showToast('La contraseña debe tener al menos 6 caracteres', 'error');
      return;
    }
    if (pass1 !== pass2) {
      showToast('Las contraseñas no coinciden', 'error');
      return;
    }
    setPassOpen(false);
    setPass1('');
    setPass2('');
    showToast('Contraseña actualizada');
  };

  return (
    <div style={{ animation: 'kin .3s ease', maxWidth: '820px' }}>
      <div style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '22px', padding: '30px', marginBottom: '22px', display: 'flex', alignItems: 'center', gap: '20px' }}>
        <div
          style={{
            width: '72px',
            height: '72px',
            borderRadius: '20px',
            background: '#FF5A36',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: "'Sora'",
            fontWeight: 800,
            fontSize: '28px',
          }}
        >
          {p.inicial}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "'Sora'", fontSize: '24px', fontWeight: 800 }}>{p.nombre}</div>
          <div style={{ fontSize: '14px', color: '#6B6473' }}>
            {p.email} · CI {p.doc}
          </div>
        </div>
        <span style={{ fontSize: '12px', fontWeight: 700, color: '#fff', background: '#17121F', padding: '7px 14px', borderRadius: '9px' }}>{p.nivel}</span>
      </div>
      <div className="k-app2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
        <div style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '20px', padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <div style={{ fontWeight: 700, fontSize: '15px' }}>Datos personales</div>
            <span
              onClick={() => {
                setTel(p.tel);
                setEmail(p.email);
                setDir(p.dir);
                setEditOpen(true);
              }}
              style={{ fontSize: '13px', fontWeight: 700, color: '#E8482A', cursor: 'pointer' }}
            >
              Editar
            </span>
          </div>
          {[
            ['Teléfono', p.tel],
            ['Correo', p.email],
            ['Dirección', p.dir],
            ['Documento', 'CI ' + p.doc],
          ].map((d, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '11px 0', borderBottom: i < 3 ? '1px solid rgba(23,18,31,.06)' : 'none', fontSize: '14px', gap: '12px' }}>
              <span style={{ color: '#6B6473', flex: 'none' }}>{d[0]}</span>
              <span style={{ fontWeight: 600, textAlign: 'right', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d[1]}</span>
            </div>
          ))}
        </div>
        <div style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '20px', padding: '24px' }}>
          <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '12px' }}>Seguridad y ajustes</div>
          <div
            onClick={() => setPassOpen(true)}
            style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '11px 0', borderBottom: '1px solid rgba(23,18,31,.06)', cursor: 'pointer', fontWeight: 600, fontSize: '14px' }}
          >
            <span style={{ fontSize: '16px' }}>🔒</span>
            Cambiar contraseña
            <span style={{ marginLeft: 'auto', color: '#6B6473' }}>›</span>
          </div>
          <div
            onClick={() => showToast('Este es tu único dispositivo vinculado')}
            style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '11px 0', borderBottom: '1px solid rgba(23,18,31,.06)', cursor: 'pointer', fontWeight: 600, fontSize: '14px' }}
          >
            <span style={{ fontSize: '16px' }}>📱</span>
            Dispositivos vinculados
            <span style={{ marginLeft: 'auto', color: '#6B6473', fontSize: '12.5px' }}>1 activo ›</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '11px 0', borderBottom: '1px solid rgba(23,18,31,.06)', fontWeight: 600, fontSize: '14px' }}>
            <span style={{ fontSize: '16px' }}>🔔</span>
            Notificaciones push
            <span style={{ marginLeft: 'auto' }}>
              <Switch on={p.notifPush} onToggle={() => { updateProfile({ notifPush: !p.notifPush }); showToast('Notificaciones ' + (!p.notifPush ? 'activadas' : 'desactivadas')); }} />
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '11px 0', fontWeight: 600, fontSize: '14px' }}>
            <span style={{ fontSize: '16px' }}>👆</span>
            Ingreso con biometría
            <span style={{ marginLeft: 'auto' }}>
              <Switch on={p.biometria} onToggle={() => { updateProfile({ biometria: !p.biometria }); showToast('Biometría ' + (!p.biometria ? 'activada' : 'desactivada')); }} />
            </span>
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', gap: '12px', marginTop: '22px', flexWrap: 'wrap' }}>
        <button
          onClick={() => {
            logout();
            showToast('Cerraste sesión. ¡Hasta pronto!');
          }}
          style={{ background: '#fff', border: '1.5px solid rgba(214,69,69,.4)', color: '#D64545', cursor: 'pointer', fontWeight: 700, fontSize: '14.5px', padding: '13px 24px', borderRadius: '12px' }}
        >
          Cerrar sesión
        </button>
        <button
          onClick={() => setResetOpen(true)}
          style={{ background: 'none', border: 'none', color: '#6B6473', cursor: 'pointer', fontWeight: 600, fontSize: '13.5px', padding: '13px 10px' }}
        >
          ↺ Restablecer datos de la demo
        </button>
      </div>

      {editOpen && (
        <Modal onClose={() => setEditOpen(false)} width={420}>
          <h3 style={{ fontFamily: "'Sora'", fontSize: '22px', fontWeight: 800, margin: '0 0 18px' }}>Editar mis datos</h3>
          <label style={{ fontSize: '13px', fontWeight: 700, color: '#3a3342' }}>Teléfono</label>
          <input value={tel} onChange={(e) => setTel(e.target.value)} style={inputStyle} />
          <label style={{ fontSize: '13px', fontWeight: 700, color: '#3a3342' }}>Correo electrónico</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} style={inputStyle} />
          <label style={{ fontSize: '13px', fontWeight: 700, color: '#3a3342' }}>Dirección</label>
          <input value={dir} onChange={(e) => setDir(e.target.value)} style={{ ...inputStyle, marginBottom: '20px' }} />
          <button
            onClick={guardarDatos}
            style={{ width: '100%', background: '#FF5A36', border: 'none', cursor: 'pointer', color: '#fff', fontWeight: 700, fontSize: '15px', padding: '14px', borderRadius: '12px' }}
          >
            Guardar cambios
          </button>
        </Modal>
      )}

      {passOpen && (
        <Modal onClose={() => setPassOpen(false)} width={400}>
          <h3 style={{ fontFamily: "'Sora'", fontSize: '22px', fontWeight: 800, margin: '0 0 18px' }}>Cambiar contraseña</h3>
          <label style={{ fontSize: '13px', fontWeight: 700, color: '#3a3342' }}>Nueva contraseña</label>
          <input value={pass1} onChange={(e) => setPass1(e.target.value)} type="password" placeholder="••••••••" style={inputStyle} />
          <label style={{ fontSize: '13px', fontWeight: 700, color: '#3a3342' }}>Repetir contraseña</label>
          <input value={pass2} onChange={(e) => setPass2(e.target.value)} type="password" placeholder="••••••••" style={{ ...inputStyle, marginBottom: '20px' }} />
          <button
            onClick={cambiarPass}
            style={{ width: '100%', background: '#FF5A36', border: 'none', cursor: 'pointer', color: '#fff', fontWeight: 700, fontSize: '15px', padding: '14px', borderRadius: '12px' }}
          >
            Actualizar contraseña
          </button>
        </Modal>
      )}

      {resetOpen && (
        <Modal onClose={() => setResetOpen(false)} width={400}>
          <h3 style={{ fontFamily: "'Sora'", fontSize: '22px', fontWeight: 800, margin: '0 0 10px' }}>¿Restablecer la demo?</h3>
          <p style={{ fontSize: '14px', color: '#6B6473', lineHeight: 1.6, margin: '0 0 20px' }}>
            Se vuelven a cargar los saldos, movimientos y productos originales de ejemplo. Esta acción no se puede deshacer.
          </p>
          <button
            onClick={() => {
              resetDemo();
              setResetOpen(false);
              showToast('Demo restablecida con los datos originales');
            }}
            style={{ width: '100%', background: '#D64545', border: 'none', cursor: 'pointer', color: '#fff', fontWeight: 700, fontSize: '15px', padding: '14px', borderRadius: '12px' }}
          >
            Sí, restablecer
          </button>
          <button
            onClick={() => setResetOpen(false)}
            style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', color: '#6B6473', fontWeight: 600, fontSize: '13.5px', padding: '12px', marginTop: '4px' }}
          >
            Cancelar
          </button>
        </Modal>
      )}
    </div>
  );
}
