import ProductHero from '../../components/ui/ProductHero';
import FeatureGrid from '../../components/ui/FeatureGrid';
import { useOnboarding } from '../../context/OnboardingContext';

export default function Cuentas() {
  const { openAbrir } = useOnboarding();

  return (
    <div>
      <ProductHero
        kicker="Cuenta Kuara"
        title="Una cuenta que trabaja para vos"
        sub="Caja de ahorro y cuenta corriente en guaraníes y dólares. Sin costo de apertura ni mantenimiento, con tu CBU al instante."
        cta="Abrir mi cuenta"
      />
      <FeatureGrid
        items={[
          ['⚡', 'CBU inmediato', 'Recibí transferencias apenas abrís tu cuenta, sin esperar días.'],
          ['💵', 'Guaraníes y dólares', 'Manejá tus dos monedas desde la misma app y cambiá al mejor tipo.'],
          ['🚫', 'Cero costos ocultos', 'Sin mantenimiento, sin mínimos, sin sorpresas a fin de mes.'],
          ['📲', 'Todo digital', 'Extractos, comprobantes y CBU siempre a mano en el celular.'],
          ['🔁', 'Débitos automáticos', 'Programá el pago de tus servicios y olvidate de las fechas.'],
          ['🛡️', 'Depósitos protegidos', 'Tu plata respaldada por el Fondo de Garantía de Depósitos.'],
        ]}
      />
      <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '0 24px 80px' }}>
        <div className="k-grid2" style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '22px', padding: '40px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '34px' }}>
          <div>
            <h3 style={{ fontFamily: "'Sora'", fontSize: '26px', fontWeight: 800, margin: '0 0 18px' }}>Comparación de cuentas</h3>
            {[
              ['Apertura', 'Gratis'],
              ['Mantenimiento mensual', '₲ 0'],
              ['Transferencias SIPAP', 'Ilimitadas y gratis'],
              ['Extracción en cajeros', '4 gratis por mes'],
              ['Cuenta en dólares', 'Incluida'],
            ].map((r, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '13px 0', borderBottom: '1px solid rgba(23,18,31,.07)', fontSize: '15px' }}>
                <span style={{ color: '#6B6473' }}>{r[0]}</span>
                <span style={{ fontWeight: 700 }}>{r[1]}</span>
              </div>
            ))}
          </div>
          <div style={{ background: '#FDF6F1', borderRadius: '18px', padding: '30px', textAlign: 'center' }}>
            <div style={{ fontSize: '42px', marginBottom: '10px' }}>🎉</div>
            <h4 style={{ fontFamily: "'Sora'", fontSize: '22px', fontWeight: 800, margin: '0 0 10px' }}>Abrila en 5 minutos</h4>
            <p style={{ fontSize: '14.5px', color: '#6B6473', lineHeight: 1.6, margin: '0 0 20px' }}>Solo necesitás tu cédula de identidad y una selfie.</p>
            <button
              onClick={openAbrir}
              style={{ background: '#FF5A36', border: 'none', cursor: 'pointer', color: '#fff', fontWeight: 700, fontSize: '15px', padding: '14px 26px', borderRadius: '12px' }}
            >
              Empezar ahora
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
