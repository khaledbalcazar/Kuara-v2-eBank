import ProductHero from '../../components/ui/ProductHero';
import { faqData } from '../../data/mockData';
import { useChat } from '../../context/ChatContext';
import { useToast } from '../../context/ToastContext';

export default function Ayuda() {
  const { openChat } = useChat();
  const { showToast } = useToast();

  const contactTiles: [string, string, () => void][] = [
    ['💬', 'Chat 24 hs', openChat],
    ['📞', '0800 11 KUARA', () => showToast('Llamando a soporte…')],
    ['✉️', 'hola@kuara.com.py', () => showToast('Abriendo tu correo…')],
  ];

  return (
    <div>
      <ProductHero
        kicker="Centro de ayuda"
        title="Estamos para vos, siempre"
        sub="Chat y teléfono disponibles las 24 horas. Encontrá respuestas rápidas o hablá con una persona real."
        cta="Abrir el chat"
      />
      <div style={{ maxWidth: '760px', margin: '0 auto', padding: '70px 24px 40px' }}>
        <h3 style={{ fontFamily: "'Sora'", fontSize: '26px', fontWeight: 800, margin: '0 0 24px' }}>Preguntas frecuentes</h3>
        {faqData.map((f, i) => (
          <div key={i} style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '16px', padding: '22px 24px', marginBottom: '12px' }}>
            <div style={{ fontWeight: 700, fontSize: '16px', marginBottom: '8px' }}>{f[0]}</div>
            <p style={{ fontSize: '14.5px', color: '#6B6473', lineHeight: 1.6, margin: 0 }}>{f[1]}</p>
          </div>
        ))}
      </div>
      <div className="k-grid3" style={{ maxWidth: '760px', margin: '0 auto', padding: '0 24px 80px', display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '16px' }}>
        {contactTiles.map((c, i) => (
          <div key={i} onClick={c[2]} style={{ background: '#17121F', color: '#fff', borderRadius: '16px', padding: '24px', textAlign: 'center', cursor: 'pointer' }}>
            <div style={{ fontSize: '26px', marginBottom: '8px' }}>{c[0]}</div>
            <div style={{ fontWeight: 700, fontSize: '15px' }}>{c[1]}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
