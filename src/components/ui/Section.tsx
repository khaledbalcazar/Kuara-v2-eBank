import type { CSSProperties, ReactNode } from 'react';

interface SectionProps {
  kicker?: string;
  title: string;
  sub?: string;
  children: ReactNode;
  dark?: boolean;
}

export default function Section({ kicker, title, sub, children, dark }: SectionProps) {
  const style: CSSProperties = {
    padding: '80px 24px',
    background: dark ? '#17121F' : 'transparent',
    color: dark ? '#fff' : '#17121F',
  };
  return (
    <section style={style}>
      <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 52px' }}>
          {kicker && (
            <div
              style={{
                display: 'inline-block',
                fontSize: '13px',
                fontWeight: 800,
                letterSpacing: '.1em',
                textTransform: 'uppercase',
                color: '#FF5A36',
                marginBottom: '14px',
              }}
            >
              {kicker}
            </div>
          )}
          <h2 style={{ fontFamily: "'Sora'", fontSize: '40px', fontWeight: 800, letterSpacing: '-.02em', margin: '0 0 14px', lineHeight: 1.1 }}>
            {title}
          </h2>
          {sub && (
            <p style={{ fontSize: '17px', color: dark ? 'rgba(255,255,255,.6)' : '#6B6473', lineHeight: 1.6, margin: 0 }}>{sub}</p>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}
