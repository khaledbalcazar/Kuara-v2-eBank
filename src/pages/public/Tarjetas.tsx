import ProductHero from '../../components/ui/ProductHero';
import FeatureGrid from '../../components/ui/FeatureGrid';

export default function Tarjetas() {
  return (
    <div>
      <ProductHero
        kicker="Tarjetas"
        title="Tus tarjetas, bajo control total"
        sub="Débito y crédito Visa y Mastercard internacionales. Congelalas, cambiá el PIN y seguí tus consumos en tiempo real desde la app."
        cta="Pedir mi tarjeta"
      />
      <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '70px 24px 30px', display: 'flex', gap: '30px', justifyContent: 'center', flexWrap: 'wrap' }}>
        {[
          ['linear-gradient(135deg,#17121F,#3a2d4d)', 'Kuara Black', 'VISA', 'Crédito'],
          ['linear-gradient(135deg,#FF5A36,#FF8A4C)', 'Kuara Débito', 'Mastercard', 'Débito'],
        ].map((c, i) => (
          <div
            key={i}
            style={{ width: '330px', height: '200px', borderRadius: '20px', background: c[0], color: '#fff', padding: '26px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 24px 50px rgba(23,18,31,.28)' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: "'Sora'", fontWeight: 800, fontSize: '19px' }}>Kuara</span>
              <span style={{ fontSize: '12px', opacity: 0.8, fontWeight: 700 }}>{c[3]}</span>
            </div>
            <div style={{ width: '44px', height: '32px', borderRadius: '7px', background: 'rgba(255,255,255,.35)' }} />
            <div>
              <div style={{ fontSize: '17px', letterSpacing: '.14em', fontWeight: 600 }}>•••• •••• •••• {i ? '8820' : '4417'}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px', fontSize: '13px', opacity: 0.9 }}>
                <span>{c[1]}</span>
                <span style={{ fontWeight: 800, fontStyle: 'italic' }}>{c[2]}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <FeatureGrid
        items={[
          ['❄️', 'Congelá al instante', 'Perdiste la tarjeta? Bloqueala desde la app en un toque.'],
          ['🎁', 'Cashback 5%', 'Recuperá parte de tus compras en comercios adheridos.'],
          ['🌎', 'Sin costos en el exterior', 'Comprá online y viajá con el mejor tipo de cambio.'],
          ['🔢', 'PIN dinámico', 'Cambiá tu PIN y límites cuando quieras.'],
          ['💳', 'Tarjetas virtuales', 'Generá tarjetas para tus compras online seguras.'],
          ['🔔', 'Alertas en vivo', 'Enterate de cada consumo con una notificación al toque.'],
        ]}
      />
    </div>
  );
}
