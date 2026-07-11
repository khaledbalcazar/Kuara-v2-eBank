interface FeatureGridProps {
  items: [string, string, string][];
}

export default function FeatureGrid({ items }: FeatureGridProps) {
  return (
    <div
      className="k-grid3"
      style={{ maxWidth: '1240px', margin: '0 auto', padding: '70px 24px', display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '22px' }}
    >
      {items.map((it, i) => (
        <div key={i} style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '18px', padding: '26px' }}>
          <div style={{ fontSize: '26px', marginBottom: '14px' }}>{it[0]}</div>
          <h3 style={{ fontFamily: "'Sora'", fontSize: '18px', fontWeight: 700, margin: '0 0 8px' }}>{it[1]}</h3>
          <p style={{ fontSize: '14.5px', color: '#6B6473', lineHeight: 1.6, margin: 0 }}>{it[2]}</p>
        </div>
      ))}
    </div>
  );
}
