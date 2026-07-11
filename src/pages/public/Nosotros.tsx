import ProductHero from '../../components/ui/ProductHero';

export default function Nosotros() {
  return (
    <div>
      <ProductHero
        kicker="Sobre Kuara"
        title="Democratizar la banca en Paraguay"
        sub="Nacimos en 2021 con una idea simple: que cualquier paraguayo pueda tener un banco moderno, justo y transparente en la palma de la mano."
        cta="Sumate a Kuara"
      />
      <div className="k-grid4" style={{ maxWidth: '1240px', margin: '0 auto', padding: '70px 24px', display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '20px' }}>
        {[
          ['+1,2M', 'clientes activos'],
          ['+8.000', 'comercios adheridos'],
          ['₲ 4.2B', 'transaccionados por mes'],
          ['180', 'colaboradores'],
        ].map((s, i) => (
          <div key={i} style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '18px', padding: '30px', textAlign: 'center' }}>
            <div style={{ fontFamily: "'Sora'", fontSize: '38px', fontWeight: 800, color: '#FF5A36' }}>{s[0]}</div>
            <div style={{ fontSize: '14px', color: '#6B6473', marginTop: '4px' }}>{s[1]}</div>
          </div>
        ))}
      </div>
      <div style={{ maxWidth: '760px', margin: '0 auto', padding: '0 24px 80px', textAlign: 'center' }}>
        <p style={{ fontSize: '19px', lineHeight: 1.7, color: '#4a4350' }}>
          Somos una entidad financiera regulada y supervisada por el Banco Central del Paraguay. Combinamos tecnología de punta con un equipo humano que atiende
          las 24 horas, porque creemos que la mejor tecnología es la que se siente cercana.
        </p>
      </div>
    </div>
  );
}
