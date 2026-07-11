import type { Card } from '../context/bankTypes';

function ChipIcon() {
  return (
    <svg width="40" height="30" viewBox="0 0 40 30" fill="none">
      <defs>
        <linearGradient id="chipGold" x1="0" y1="0" x2="40" y2="30" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F6E7B4" />
          <stop offset="0.5" stopColor="#D9B968" />
          <stop offset="1" stopColor="#B3924A" />
        </linearGradient>
      </defs>
      <rect x="0.5" y="0.5" width="39" height="29" rx="6" fill="url(#chipGold)" stroke="rgba(0,0,0,.15)" />
      <g stroke="rgba(0,0,0,.25)" strokeWidth="0.8">
        <line x1="0.5" y1="10" x2="39.5" y2="10" />
        <line x1="0.5" y1="20" x2="39.5" y2="20" />
        <line x1="13.3" y1="0.5" x2="13.3" y2="10" />
        <line x1="26.6" y1="0.5" x2="26.6" y2="10" />
        <line x1="13.3" y1="20" x2="13.3" y2="29.5" />
        <line x1="26.6" y1="20" x2="26.6" y2="29.5" />
        <rect x="13.3" y="10" width="13.3" height="10" fill="none" />
      </g>
    </svg>
  );
}

function ContactlessIcon({ color = 'rgba(255,255,255,.85)' }: { color?: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" style={{ transform: 'rotate(90deg)' }}>
      <path d="M8 4C11.5 6.5 11.5 17.5 8 20" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M11.3 1.5C16.5 5 16.5 19 11.3 22.5" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M14.6 -1C20.5 3.5 20.5 20.5 14.6 25" stroke={color} strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

/** Marca de red estilizada: no reproduce el isotipo oficial (evita el uso indebido de una marca registrada en un prototipo), pero conserva el lenguaje visual reconocible de cada red. */
function NetworkMark({ red }: { red: string }) {
  if (red === 'Mastercard') {
    return (
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <div style={{ width: '26px', height: '26px', borderRadius: '50%', background: 'rgba(255,255,255,.9)' }} />
        <div style={{ width: '26px', height: '26px', borderRadius: '50%', background: 'rgba(255,255,255,.55)', marginLeft: '-10px' }} />
      </div>
    );
  }
  return <span style={{ fontFamily: "'Sora'", fontWeight: 800, fontSize: '19px', fontStyle: 'italic', letterSpacing: '.02em' }}>VISA</span>;
}

interface CardVisualProps {
  card: Card;
  puntosKuara?: number;
  cvv?: { code: string; secondsLeft: number };
}

export default function CardVisual({ card, puntosKuara, cvv }: CardVisualProps) {
  return (
    <div
      style={{
        width: '100%',
        height: '212px',
        borderRadius: '20px',
        background: card.bg,
        color: '#fff',
        padding: '22px 24px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxShadow: '0 20px 44px rgba(23,18,31,.28)',
        filter: card.frozen ? 'grayscale(.85) brightness(.75)' : 'none',
        transition: 'filter .25s',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Brillo decorativo sutil */}
      <div style={{ position: 'absolute', top: '-60px', right: '-40px', width: '180px', height: '180px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,.14), transparent 70%)' }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <svg width="20" height="20" viewBox="0 0 34 34" fill="none">
              <rect width="34" height="34" rx="11" fill="rgba(255,255,255,.16)" />
              <circle cx="17" cy="17" r="6.2" fill="#fff" />
            </svg>
            <span style={{ fontFamily: "'Sora'", fontWeight: 800, fontSize: '16px' }}>Kuara</span>
          </div>
          <span style={{ fontSize: '11px', opacity: 0.85, fontWeight: 700 }}>{card.tipo}</span>
        </div>
        {puntosKuara !== undefined && (
          <div style={{ background: 'rgba(255,255,255,.18)', border: '1px solid rgba(255,255,255,.28)', borderRadius: '999px', padding: '4px 10px', fontSize: '10.5px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '4px' }}>
            ✦ Kuara+ {puntosKuara.toLocaleString('es-PY')}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', position: 'relative' }}>
        <ChipIcon />
        <ContactlessIcon />
        {card.tipo === 'Virtual' && cvv && (
          <div
            style={{
              marginLeft: 'auto',
              background: 'rgba(0,0,0,0.3)',
              padding: '4px 10px',
              borderRadius: '8px',
              fontSize: '11px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              border: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            <span style={{ opacity: 0.9 }}>CVV:</span>
            <span style={{ fontFamily: 'monospace', letterSpacing: '1px', color: '#10b981', background: '#ffffff', padding: '1px 6px', borderRadius: '4px', fontSize: '12px', fontWeight: 900 }}>
              {cvv.code}
            </span>
            <span style={{ fontSize: '9px', opacity: 0.8 }}>{cvv.secondsLeft}s</span>
          </div>
        )}
      </div>

      <div style={{ position: 'relative' }}>
        <div style={{ fontSize: '17px', letterSpacing: '.14em', fontFamily: "'JetBrains Mono', monospace" }}>•••• •••• •••• {card.last4}</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '9px' }}>
          <div>
            <div style={{ fontSize: '9px', opacity: 0.65, textTransform: 'uppercase', letterSpacing: '.06em' }}>Titular</div>
            <div style={{ fontSize: '13px', opacity: 0.95, fontWeight: 600 }}>{card.nombre}</div>
          </div>
          <NetworkMark red={card.red} />
        </div>
      </div>
    </div>
  );
}
