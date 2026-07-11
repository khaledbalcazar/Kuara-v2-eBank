import ProductHero from '../../components/ui/ProductHero';
import FeatureGrid from '../../components/ui/FeatureGrid';
import { beneficiosData } from '../../data/mockData';

export default function Beneficios() {
  return (
    <div>
      <ProductHero
        kicker="Beneficios Kuara"
        title="Tu tarjeta te devuelve plata"
        sub="Descuentos y reintegros en cientos de comercios de todo el Paraguay. Cuanto más usás Kuara, más ganás."
        cta="Quiero mis beneficios"
      />
      <FeatureGrid items={beneficiosData} />
    </div>
  );
}
