import { useNavigate } from 'react-router-dom';
import ProductHero from '../../components/ui/ProductHero';

export default function Inversiones() {
  const navigate = useNavigate();

  return (
    <div>
      <ProductHero
        kicker="Inversiones"
        title="Que tu plata no duerma"
        sub="Plazos fijos digitales y fondos de inversión desde ₲ 500.000. Constituilos en segundos y seguí tu rendimiento en vivo."
        cta="Empezar a invertir"
      />
      <div className="k-grid3" style={{ maxWidth: '1240px', margin: '0 auto', padding: '70px 24px', display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '20px' }}>
        {[
          ['Plazo fijo 30 días', '12,5%', 'Ideal para empezar. Capital + intereses garantizados.'],
          ['Plazo fijo 90 días', '15,0%', 'Mayor rendimiento a mediano plazo.'],
          ['Plazo fijo 180 días', '17,5%', 'La mejor tasa para tu ahorro de largo plazo.'],
        ].map((p, i) => (
          <div
            key={i}
            style={{
              background: i === 2 ? '#17121F' : '#fff',
              color: i === 2 ? '#fff' : '#17121F',
              border: '1px solid rgba(23,18,31,.07)',
              borderRadius: '20px',
              padding: '30px',
            }}
          >
            <div style={{ fontSize: '14px', fontWeight: 700, opacity: 0.7, marginBottom: '6px' }}>{p[0]}</div>
            <div style={{ fontFamily: "'Sora'", fontSize: '46px', fontWeight: 800, color: '#FF5A36', lineHeight: 1 }}>
              {p[1]}
              <span style={{ fontSize: '18px' }}> TNA</span>
            </div>
            <p style={{ fontSize: '14px', color: i === 2 ? 'rgba(255,255,255,.6)' : '#6B6473', lineHeight: 1.6, margin: '16px 0 20px' }}>{p[2]}</p>
            <button
              onClick={() => navigate('/login')}
              style={{ width: '100%', background: i === 2 ? '#FF5A36' : '#FDF6F1', color: i === 2 ? '#fff' : '#17121F', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '14.5px', padding: '13px', borderRadius: '11px' }}
            >
              Constituir
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
