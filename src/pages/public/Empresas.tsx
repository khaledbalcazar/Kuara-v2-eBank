import ProductHero from '../../components/ui/ProductHero';
import FeatureGrid from '../../components/ui/FeatureGrid';

export default function Empresas() {
  return (
    <div>
      <ProductHero
        kicker="Kuara Empresas"
        title="El banco de tu negocio"
        sub="Cuentas empresariales, pagos masivos de sueldos, cobranzas con QR y links de pago. Todo para que tu PyME crezca sin fricción."
        cta="Abrir cuenta empresa"
      />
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
