import { useNavigate } from 'react-router-dom';
import { useOnboarding } from '../../context/OnboardingContext';
import Section from '../../components/ui/Section';
import { productos } from '../../data/mockData';

export default function Home() {
  const navigate = useNavigate();
  const { openAbrir } = useOnboarding();

  const goProduct = (path: string) => {
    navigate(path);
    window.scrollTo(0, 0);
  };

  return (
    <div>
      {/* HERO */}
      <section style={{ position: 'relative', overflow: 'hidden', background: '#FDF6F1' }}>
        <div
          className="k-herogrid"
          style={{ maxWidth: '1240px', margin: '0 auto', padding: '70px 24px 90px', display: 'grid', gridTemplateColumns: '1.05fr .95fr', gap: '40px', alignItems: 'center' }}
        >
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: '#fff',
                border: '1px solid rgba(23,18,31,.08)',
                borderRadius: '999px',
                padding: '7px 14px',
                fontSize: '13px',
                fontWeight: 700,
                marginBottom: '22px',
              }}
            >
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#4ADE9B' }} />
              Regulado por el Banco Central del Paraguay
            </div>
            <h1 style={{ fontFamily: "'Sora'", fontSize: '62px', lineHeight: 1.02, fontWeight: 800, letterSpacing: '-.03em', margin: '0 0 22px' }}>
              El banco que <span style={{ color: '#FF5A36' }}>brilla</span> con vos.
            </h1>
            <p style={{ fontSize: '19px', color: '#4a4350', lineHeight: 1.55, maxWidth: '480px', margin: '0 0 32px' }}>
              Abrí tu cuenta 100% online en 5 minutos. Sin filas, sin costos ocultos y con toda tu plata en el celular.
            </p>
            <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
              <button
                onClick={openAbrir}
                style={{ background: '#FF5A36', border: 'none', cursor: 'pointer', color: '#fff', fontSize: '16px', fontWeight: 700, padding: '16px 30px', borderRadius: '14px', boxShadow: '0 12px 28px rgba(255,90,54,.34)' }}
              >
                Abrí tu cuenta gratis
              </button>
              <button
                onClick={() => navigate('/login')}
                style={{ background: '#fff', border: '1.5px solid rgba(23,18,31,.14)', cursor: 'pointer', color: '#17121F', fontSize: '16px', fontWeight: 700, padding: '16px 30px', borderRadius: '14px' }}
              >
                Ver la banca web
              </button>
            </div>
            <div style={{ display: 'flex', gap: '34px', marginTop: '42px' }}>
              <div>
                <div style={{ fontFamily: "'Sora'", fontSize: '30px', fontWeight: 800 }}>+1,2M</div>
                <div style={{ fontSize: '13.5px', color: '#6B6473' }}>clientes</div>
              </div>
              <div>
                <div style={{ fontFamily: "'Sora'", fontSize: '30px', fontWeight: 800 }}>₲ 0</div>
                <div style={{ fontSize: '13.5px', color: '#6B6473' }}>mantenimiento</div>
              </div>
              <div>
                <div style={{ fontFamily: "'Sora'", fontSize: '30px', fontWeight: 800 }}>4.9★</div>
                <div style={{ fontSize: '13.5px', color: '#6B6473' }}>en app stores</div>
              </div>
            </div>
          </div>

          {/* PHONE MOCK */}
          <div style={{ display: 'flex', justifyContent: 'center', position: 'relative' }}>
            <div
              style={{
                position: 'absolute',
                width: '340px',
                height: '340px',
                borderRadius: '50%',
                background: 'radial-gradient(circle,rgba(255,90,54,.28),transparent 70%)',
                filter: 'blur(10px)',
              }}
            />
            <div
              style={{
                width: '300px',
                background: '#17121F',
                borderRadius: '40px',
                padding: '14px',
                boxShadow: '0 40px 80px rgba(23,18,31,.34)',
                position: 'relative',
                animation: 'kfloat 6s ease-in-out infinite',
              }}
            >
              <div style={{ background: '#FDF6F1', borderRadius: '28px', overflow: 'hidden', height: '560px' }}>
                <div style={{ background: 'linear-gradient(135deg,#FF5A36,#FF8A4C)', padding: '26px 22px 30px', color: '#fff' }}>
                  <div style={{ fontSize: '13px', opacity: 0.85 }}>Hola, Camila 👋</div>
                  <div style={{ fontSize: '13px', opacity: 0.85, marginTop: '14px' }}>Saldo disponible</div>
                  <div style={{ fontFamily: "'Sora'", fontSize: '32px', fontWeight: 800, marginTop: '2px' }}>₲ 12.840.500</div>
                  <div style={{ display: 'flex', gap: '8px', marginTop: '18px' }}>
                    {['Transferir', 'Pagar', 'QR'].map((t) => (
                      <div key={t} style={{ flex: 1, background: 'rgba(255,255,255,.2)', borderRadius: '11px', padding: '9px 0', textAlign: 'center', fontSize: '12.5px', fontWeight: 700 }}>
                        {t}
                      </div>
                    ))}
                  </div>
                </div>
                <div style={{ padding: '18px' }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '12px' }}>Últimos movimientos</div>
                  {[
                    ['💼', 'Sueldo', '+₲ 6.500.000', '#159A6B'],
                    ['🛒', 'Supermercado', '-₲ 185.400', '#17121F'],
                    ['⚡', 'ANDE', '-₲ 342.000', '#17121F'],
                    ['▶', 'Netflix', '-₲ 55.000', '#17121F'],
                  ].map((m, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '11px', padding: '10px 0', borderBottom: '1px solid rgba(23,18,31,.06)' }}>
                      <div
                        style={{
                          width: '34px',
                          height: '34px',
                          borderRadius: '10px',
                          background: '#fff',
                          border: '1px solid rgba(23,18,31,.07)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '15px',
                        }}
                      >
                        {m[0]}
                      </div>
                      <div style={{ flex: 1, fontSize: '13px', fontWeight: 600 }}>{m[1]}</div>
                      <div style={{ fontSize: '12.5px', fontWeight: 700, color: m[3] }}>{m[2]}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST BAR */}
      <div style={{ background: '#fff', borderTop: '1px solid rgba(23,18,31,.06)', borderBottom: '1px solid rgba(23,18,31,.06)' }}>
        <div
          style={{
            maxWidth: '1240px',
            margin: '0 auto',
            padding: '26px 24px',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '18px 40px',
            justifyContent: 'space-between',
            alignItems: 'center',
            color: '#6B6473',
            fontSize: '14.5px',
            fontWeight: 600,
          }}
        >
          <span>🔒 Seguridad nivel bancario</span>
          <span>⚡ Transferencias SIPAP al instante</span>
          <span>🛡️ Depósitos garantizados (FGD)</span>
          <span>📞 Soporte humano 24 hs</span>
          <span>🇵🇾 100% paraguayo</span>
        </div>
      </div>

      {/* PRODUCTOS */}
      <Section kicker="Todo en un lugar" title="Un banco completo, en tu bolsillo" sub="Cuentas, tarjetas, préstamos e inversiones. Todo lo que necesitás, sin vueltas.">
        <div className="k-grid3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '20px' }}>
          {productos.map((p, i) => (
            <div
              key={i}
              onClick={() => goProduct(p[3])}
              style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '20px', padding: '28px', cursor: 'pointer', transition: 'transform .2s,box-shadow .2s' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 16px 36px rgba(23,18,31,.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = '';
                e.currentTarget.style.boxShadow = '';
              }}
            >
              <div style={{ width: '52px', height: '52px', borderRadius: '15px', background: '#FDF6F1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', marginBottom: '18px' }}>
                {p[0]}
              </div>
              <h3 style={{ fontFamily: "'Sora'", fontSize: '21px', fontWeight: 700, margin: '0 0 9px' }}>{p[1]}</h3>
              <p style={{ fontSize: '14.5px', color: '#6B6473', lineHeight: 1.6, margin: '0 0 16px' }}>{p[2]}</p>
              <span style={{ fontSize: '14px', fontWeight: 700, color: '#E8482A' }}>Conocer más →</span>
            </div>
          ))}
        </div>
      </Section>

      {/* FRANJA CORAL — App */}
      <section style={{ padding: '20px 24px 90px' }}>
        <div
          className="k-grid2"
          style={{
            maxWidth: '1240px',
            margin: '0 auto',
            background: 'linear-gradient(135deg,#FF5A36,#FF8A4C)',
            borderRadius: '28px',
            padding: '56px',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '40px',
            alignItems: 'center',
            color: '#fff',
            overflow: 'hidden',
          }}
        >
          <div>
            <div style={{ fontSize: '13px', fontWeight: 800, letterSpacing: '.1em', textTransform: 'uppercase', opacity: 0.85, marginBottom: '14px' }}>App Kuara</div>
            <h2 style={{ fontFamily: "'Sora'", fontSize: '42px', fontWeight: 800, letterSpacing: '-.02em', lineHeight: 1.05, margin: '0 0 16px' }}>
              Descargá la app y llevá el banco en el bolsillo
            </h2>
            <p style={{ fontSize: '17px', lineHeight: 1.6, opacity: 0.92, margin: '0 0 26px', maxWidth: '440px' }}>
              Transferencias, pago de servicios, QR, control de tarjetas y notificaciones al instante. Disponible para iOS y Android.
            </p>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <div style={{ background: '#17121F', color: '#fff', borderRadius: '13px', padding: '12px 22px', fontWeight: 700, fontSize: '15px' }}> App Store</div>
              <div style={{ background: '#17121F', color: '#fff', borderRadius: '13px', padding: '12px 22px', fontWeight: 700, fontSize: '15px' }}>▶ Google Play</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
            {[0, 1].map((i) => (
              <div
                key={i}
                style={{ width: '160px', height: '320px', background: 'rgba(255,255,255,.16)', border: '1px solid rgba(255,255,255,.3)', borderRadius: '26px', marginTop: i ? '40px' : '0' }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIOS */}
      <Section kicker="Historias reales" title="Más de un millón de paraguayos confían en Kuara">
        <div className="k-grid3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '20px' }}>
          {[
            ['"Abrí la cuenta desde el celu en 5 minutos. Nunca más pisé una sucursal."', 'Rodrigo M.', 'Asunción'],
            ['"El cashback en combustible me devolvió como ₲ 300.000 el mes pasado."', 'Lucía A.', 'Encarnación'],
            ['"Manejo la caja de mi comercio con Kuara Empresas. Los QR son un golazo."', 'José D.', 'Ciudad del Este'],
          ].map((t, i) => (
            <div key={i} style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '20px', padding: '28px' }}>
              <div style={{ color: '#FF5A36', fontSize: '18px', marginBottom: '12px' }}>★★★★★</div>
              <p style={{ fontSize: '16px', lineHeight: 1.6, margin: '0 0 18px', fontWeight: 500 }}>{t[0]}</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '11px' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: '#FDF6F1', border: '1px solid rgba(23,18,31,.08)' }} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '14px' }}>{t[1]}</div>
                  <div style={{ fontSize: '13px', color: '#6B6473' }}>{t[2]}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* CTA FINAL */}
      <section style={{ padding: '0 24px 90px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', background: '#17121F', borderRadius: '28px', padding: '70px 40px', textAlign: 'center', color: '#fff' }}>
          <h2 style={{ fontFamily: "'Sora'", fontSize: '44px', fontWeight: 800, letterSpacing: '-.02em', margin: '0 0 16px' }}>Tu nueva cuenta te espera</h2>
          <p style={{ fontSize: '18px', color: 'rgba(255,255,255,.6)', margin: '0 0 30px' }}>Gratis, sin costos de mantenimiento y en solo 5 minutos.</p>
          <button
            onClick={openAbrir}
            style={{ background: '#FF5A36', border: 'none', cursor: 'pointer', color: '#fff', fontSize: '17px', fontWeight: 700, padding: '17px 38px', borderRadius: '14px', boxShadow: '0 12px 30px rgba(255,90,54,.4)' }}
          >
            Abrí tu cuenta ahora
          </button>
        </div>
      </section>
    </div>
  );
}
