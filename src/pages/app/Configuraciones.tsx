import { useState } from 'react';
import { useBank } from '../../context/BankContext';
import { useToast } from '../../context/ToastContext';

export default function Configuraciones() {
  const { state, updateLimits } = useBank();
  const { showToast } = useToast();

  const [dailyGs, setDailyGs] = useState(state.limits?.dailyGs || 10000000);
  const [monthlyGs, setMonthlyGs] = useState(state.limits?.monthlyGs || 50000000);
  const [dailyUsd, setDailyUsd] = useState(state.limits?.dailyUsd || 2000);
  const [monthlyUsd, setMonthlyUsd] = useState(state.limits?.monthlyUsd || 10000);

  const handleSave = () => {
    if (dailyGs > monthlyGs) {
      showToast('El límite diario en Guaraníes no puede superar al límite mensual', 'error');
      return;
    }
    if (dailyUsd > monthlyUsd) {
      showToast('El límite diario en Dólares no puede superar al límite mensual', 'error');
      return;
    }

    updateLimits({
      dailyGs,
      monthlyGs,
      dailyUsd,
      monthlyUsd
    });
    showToast('Límites transaccionales actualizados con éxito 🛡️');
  };

  return (
    <div style={{ animation: 'kin .3s ease', maxWidth: '820px' }}>
      <div style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '22px', padding: '30px', marginBottom: '22px' }}>
        <h2 style={{ fontFamily: "'Sora', sans-serif", fontSize: '24px', fontWeight: 800, color: 'var(--ink)' }}>
          Preferencias y Límites
        </h2>
        <p style={{ color: 'var(--muted)', fontSize: '14.5px', marginTop: '6px' }}>
          Autogestioná tus límites máximos transaccionales diarios y mensuales para transferencias SIPAP, pagos de servicios y retiros.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
        {/* Guaraníes */}
        <div style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '20px', padding: '24px' }}>
          <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: '17px', fontWeight: 700, color: 'var(--ink)', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>🇵🇾</span> Límites en Guaraníes (₲)
          </h3>
          
          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px', fontWeight: 700, color: '#3a3342' }}>
              <span>Límite Diario</span>
              <span style={{ color: 'var(--coral)', fontFamily: 'monospace' }}>₲ {dailyGs.toLocaleString('es-PY')}</span>
            </div>
            <input
              type="range"
              min={1000000}
              max={50000000}
              step={500000}
              value={dailyGs}
              onChange={(e) => setDailyGs(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--coral)', marginTop: '8px', cursor: 'pointer' }}
            />
            <span style={{ fontSize: '11px', color: 'var(--muted)' }}>Min: ₲ 1.000.000 | Max: ₲ 50.000.000</span>
          </div>

          <div style={{ marginBottom: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px', fontWeight: 700, color: '#3a3342' }}>
              <span>Límite Mensual</span>
              <span style={{ color: 'var(--coral)', fontFamily: 'monospace' }}>₲ {monthlyGs.toLocaleString('es-PY')}</span>
            </div>
            <input
              type="range"
              min={5000000}
              max={250000000}
              step={1000000}
              value={monthlyGs}
              onChange={(e) => setMonthlyGs(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--coral)', marginTop: '8px', cursor: 'pointer' }}
            />
            <span style={{ fontSize: '11px', color: 'var(--muted)' }}>Min: ₲ 5.000.000 | Max: ₲ 250.000.000</span>
          </div>
        </div>

        {/* Dólares */}
        <div style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '20px', padding: '24px' }}>
          <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: '17px', fontWeight: 700, color: 'var(--ink)', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>🇺🇸</span> Límites en Dólares (USD)
          </h3>
          
          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px', fontWeight: 700, color: '#3a3342' }}>
              <span>Límite Diario</span>
              <span style={{ color: 'var(--coral)', fontFamily: 'monospace' }}>USD {dailyUsd.toLocaleString('en-US')}</span>
            </div>
            <input
              type="range"
              min={500}
              max={15000}
              step={250}
              value={dailyUsd}
              onChange={(e) => setDailyUsd(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--coral)', marginTop: '8px', cursor: 'pointer' }}
            />
            <span style={{ fontSize: '11px', color: 'var(--muted)' }}>Min: USD 500 | Max: USD 15.000</span>
          </div>

          <div style={{ marginBottom: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px', fontWeight: 700, color: '#3a3342' }}>
              <span>Límite Mensual</span>
              <span style={{ color: 'var(--coral)', fontFamily: 'monospace' }}>USD {monthlyUsd.toLocaleString('en-US')}</span>
            </div>
            <input
              type="range"
              min={2500}
              max={100000}
              step={500}
              value={monthlyUsd}
              onChange={(e) => setMonthlyUsd(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--coral)', marginTop: '8px', cursor: 'pointer' }}
            />
            <span style={{ fontSize: '11px', color: 'var(--muted)' }}>Min: USD 2.500 | Max: USD 100.000</span>
          </div>
        </div>
      </div>

      <div style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '20px', padding: '24px', marginTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: '14.5px', color: 'var(--ink)' }}>¿Deseas guardar estas preferencias?</div>
          <div style={{ fontSize: '12px', color: 'var(--muted)' }}>Los cambios se aplicarán inmediatamente y requerirán validación de firma en transferencias de alta denominación.</div>
        </div>
        <button
          onClick={handleSave}
          style={{ background: 'var(--coral)', border: 'none', color: '#fff', fontWeight: 700, fontSize: '14px', padding: '12px 24px', borderRadius: '12px', cursor: 'pointer', boxShadow: '0 4px 12px rgba(227, 6, 19, 0.15)' }}
        >
          Guardar Cambios
        </button>
      </div>

      <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '12px', color: 'var(--muted)' }}>
        Sistema de Canales Web de Kuara Banco S.A. • Compilación de producción <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>v2.0.33</span> • Estado de conexión: Online 🔒
      </div>
    </div>
  );
}
