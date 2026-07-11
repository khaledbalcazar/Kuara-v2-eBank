import { useNavigate } from 'react-router-dom';
import { useOnboarding } from '../../context/OnboardingContext';

interface ProductHeroProps {
  kicker: string;
  title: string;
  sub: string;
  cta: string;
  /** Si se pasa, el CTA navega a esta ruta en vez de abrir el alta personal genérica (usalo para flujos que no son de personas, como Empresas). */
  ctaHref?: string;
}

export default function ProductHero({ kicker, title, sub, cta, ctaHref }: ProductHeroProps) {
  const { openAbrir } = useOnboarding();
  const navigate = useNavigate();
  return (
    <section style={{ background: '#17121F', color: '#fff', padding: '70px 24px' }}>
      <div style={{ maxWidth: '760px', margin: '0 auto' }}>
        <div style={{ fontSize: '13px', fontWeight: 800, letterSpacing: '.1em', textTransform: 'uppercase', color: '#FF5A36', marginBottom: '16px' }}>
          {kicker}
        </div>
        <h1 style={{ fontFamily: "'Sora'", fontSize: '52px', fontWeight: 800, letterSpacing: '-.03em', lineHeight: 1.05, margin: '0 0 20px' }}>
          {title}
        </h1>
        <p style={{ fontSize: '19px', color: 'rgba(255,255,255,.65)', lineHeight: 1.6, margin: '0 0 30px', maxWidth: '560px' }}>{sub}</p>
        <button
          onClick={ctaHref ? () => navigate(ctaHref) : openAbrir}
          style={{ background: '#FF5A36', border: 'none', cursor: 'pointer', color: '#fff', fontSize: '16px', fontWeight: 700, padding: '15px 30px', borderRadius: '13px' }}
        >
          {cta}
        </button>
      </div>
    </section>
  );
}
