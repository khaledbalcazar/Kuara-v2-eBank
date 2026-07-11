import { useState } from 'react';
import ProductHero from '../../components/ui/ProductHero';
import FeatureGrid from '../../components/ui/FeatureGrid';
import { useToast } from '../../context/ToastContext';
import { useOnboarding } from '../../context/OnboardingContext';
import { fmt } from '../../lib/format';
import { cuotaFrancesa } from '../../lib/finance';

const TNA = 24;

export default function Prestamos() {
  const { showToast } = useToast();
  const { openAbrir } = useOnboarding();
  const [monto, setMonto] = useState(15000000);
  const [meses, setMeses] = useState(36);
  const cuota = cuotaFrancesa(monto, TNA, meses);

  return (
    <div>
      <ProductHero
        kicker="Préstamos"
        title="Préstamos aprobados en minutos"
        sub="Pedí desde ₲ 1.000.000 hasta ₲ 100.000.000 con la tasa que ves desde el primer día. Sin papeles ni garantías escondidas."
        cta="Simular mi préstamo"
      />
      <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '70px 24px' }}>
        <div style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '22px', padding: '40px', maxWidth: '620px', margin: '0 auto' }}>
          <h3 style={{ fontFamily: "'Sora'", fontSize: '24px', fontWeight: 800, margin: '0 0 22px' }}>Simulá tu cuota</h3>
          <div style={{ background: '#FDF6F1', borderRadius: '16px', padding: '26px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#6B6473', marginBottom: '6px' }}>
              <span>Monto</span>
              <span style={{ fontWeight: 700, color: '#17121F', fontSize: '18px' }}>{fmt(monto, 'Gs')}</span>
            </div>
            <input
              type="range"
              min={1000000}
              max={100000000}
              step={500000}
              value={monto}
              onChange={(e) => setMonto(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#FF5A36', margin: '10px 0' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#6B6473', margin: '18px 0 6px' }}>
              <span>Plazo</span>
              <span style={{ fontWeight: 700, color: '#17121F', fontSize: '18px' }}>{meses} meses</span>
            </div>
            <input
              type="range"
              min={6}
              max={60}
              step={6}
              value={meses}
              onChange={(e) => setMeses(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#FF5A36', margin: '10px 0' }}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 0', borderTop: '1px solid rgba(23,18,31,.07)' }}>
            <div>
              <div style={{ fontSize: '14px', color: '#6B6473' }}>Cuota mensual estimada</div>
              <div style={{ fontFamily: "'Sora'", fontSize: '30px', fontWeight: 800, color: '#FF5A36' }}>{fmt(cuota, 'Gs')}</div>
            </div>
            <div style={{ textAlign: 'right', fontSize: '13px', color: '#6B6473' }}>TNA {TNA}% · CFT 27,4%</div>
          </div>
          <button
            onClick={() => {
              showToast('Simulación lista: abrí tu cuenta para pedirlo');
              openAbrir();
            }}
            style={{ width: '100%', background: '#FF5A36', border: 'none', cursor: 'pointer', color: '#fff', fontWeight: 700, fontSize: '16px', padding: '15px', borderRadius: '13px', marginTop: '6px' }}
          >
            Solicitar este préstamo
          </button>
        </div>
      </div>
      <FeatureGrid
        items={[
          ['⏱️', 'Aprobación en minutos', 'Respuesta inmediata, todo online desde la app.'],
          ['👀', 'Tasa transparente', 'La cuota que ves es la que pagás. Cero letra chica.'],
          ['📆', 'Plazos flexibles', 'Elegí entre 6 y 60 meses según tu comodidad.'],
        ]}
      />
    </div>
  );
}
