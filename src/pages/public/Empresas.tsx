import { useNavigate } from 'react-router-dom';
import ProductHero from '../../components/ui/ProductHero';
import FeatureGrid from '../../components/ui/FeatureGrid';

export default function Empresas() {
  const navigate = useNavigate();
  return (
    <div>
      <ProductHero
        kicker="Kuara Empresas"
        title="El banco de tu negocio"
        sub="Cuentas empresariales, pagos masivos de sueldos, cobranzas con QR y links de pago. Todo para que tu PyME crezca sin fricción."
        cta="Abrir cuenta empresa"
        ctaHref="/empresas/registro"
      />
      <div style={{ textAlign: 'center', padding: '18px 24px', background: '#17121F', color: 'rgba(255,255,255,.65)', fontSize: '13.5px' }}>
        ¿Ya tenés una cuenta empresa?{' '}
        <span onClick={() => navigate('/empresas/ingresar')} style={{ color: '#FF5A36', fontWeight: 700, cursor: 'pointer' }}>
          Ingresá acá
        </span>
      </div>
      <FeatureGrid
        items={[
          ['🧾', 'Pagos masivos', 'Pagá sueldos y proveedores con un solo archivo.'],
          ['📲', 'Cobrá con QR', 'Aceptá pagos en tu local o a distancia, sin POS.'],
          ['🔗', 'Links de pago', 'Cobrá online enviando un simple link a tus clientes.'],
          ['👥', 'Multiusuario', 'Sumá a tu equipo con permisos y niveles de aprobación.'],
          ['📊', 'Conciliación', 'Exportá reportes y conciliá tu contabilidad al instante.'],
          ['💱', 'Comercio exterior', 'Operá en dólares y gestioná tus giros internacionales.'],
        ]}
      />
    </div>
  );
}
