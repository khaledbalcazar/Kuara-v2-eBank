export default function PublicFooter() {
  return (
    <footer style={{ background: '#17121F', color: '#fff', marginTop: 0 }}>
      <div
        className="k-grid4"
        style={{ maxWidth: '1240px', margin: '0 auto', padding: '64px 24px 32px', display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr 1fr', gap: '40px' }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
            <div style={{ width: '30px', height: '30px', borderRadius: '10px', background: '#FF5A36', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#fff' }} />
            </div>
            <span style={{ fontFamily: "'Sora'", fontWeight: 800, fontSize: '20px' }}>Kuara</span>
          </div>
          <p style={{ color: 'rgba(255,255,255,.55)', fontSize: '14px', lineHeight: 1.7, maxWidth: '280px', margin: '0 0 18px' }}>
            El banco digital de Paraguay. Tu plata, tus reglas — sin filas, sin letra chica, 100% desde el celular.
          </p>
          <div style={{ display: 'flex', gap: '10px' }}>
            {['IG', 'X', 'in'].map((s) => (
              <div
                key={s}
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  background: 'rgba(255,255,255,.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '13px',
                }}
              >
                {s}
              </div>
            ))}
          </div>
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '.08em', color: 'rgba(255,255,255,.4)', marginBottom: '16px' }}>
            Productos
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '11px', fontSize: '14.5px', color: 'rgba(255,255,255,.72)' }}>
            <span>Cuenta Kuara</span>
            <span>Tarjetas</span>
            <span>Préstamos</span>
            <span>Inversiones</span>
            <span>Kuara Empresas</span>
          </div>
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '.08em', color: 'rgba(255,255,255,.4)', marginBottom: '16px' }}>
            Kuara
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '11px', fontSize: '14.5px', color: 'rgba(255,255,255,.72)' }}>
            <span>Sobre nosotros</span>
            <span>Beneficios</span>
            <span>Trabajá con nosotros</span>
            <span>Prensa</span>
            <span>Blog</span>
          </div>
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '.08em', color: 'rgba(255,255,255,.4)', marginBottom: '16px' }}>
            Ayuda
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '11px', fontSize: '14.5px', color: 'rgba(255,255,255,.72)' }}>
            <span>Centro de ayuda</span>
            <span>Chat 24 hs</span>
            <span>0800 11 KUARA</span>
            <span>Seguridad</span>
            <span>Términos y condiciones</span>
          </div>
        </div>
      </div>
      <div
        style={{
          maxWidth: '1240px',
          margin: '0 auto',
          padding: '22px 24px',
          borderTop: '1px solid rgba(255,255,255,.1)',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '14px',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '12.5px',
          color: 'rgba(255,255,255,.45)',
        }}
      >
        <span>© 2026 Kuara S.A.E.C.A. — Entidad regulada y supervisada por el Banco Central del Paraguay (BCP).</span>
        <span>Asunción, Paraguay · Depósitos garantizados por FGD</span>
      </div>
    </footer>
  );
}
