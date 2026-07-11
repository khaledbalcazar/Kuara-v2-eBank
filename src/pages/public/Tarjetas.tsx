import ProductHero from '../../components/ui/ProductHero';
import FeatureGrid from '../../components/ui/FeatureGrid';
import CardVisual from '../../components/CardVisual';
import type { Card } from '../../context/bankTypes';

const showcaseCards: Card[] = [
  {
    id: 'showcase-black',
    red: 'VISA',
    nombre: 'Kuara Black',
    last4: '4417',
    tipo: 'Crédito',
    saldo: 0,
    venc: '12/29',
    bg: 'linear-gradient(135deg,#17121F,#3a2d4d)',
    frozen: false,
    exterior: true,
  },
  {
    id: 'showcase-debito',
    red: 'Mastercard',
    nombre: 'Kuara Débito',
    last4: '8820',
    tipo: 'Débito',
    saldo: 0,
    venc: '08/28',
    bg: 'linear-gradient(135deg,#FF5A36,#FF8A4C)',
    frozen: false,
    exterior: false,
  },
];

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
        {showcaseCards.map((c) => (
          <div key={c.id} style={{ width: '330px' }}>
            <CardVisual card={c} />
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
