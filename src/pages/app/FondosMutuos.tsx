import { useEffect, useState } from 'react';
import { useBank } from '../../context/BankContext';
import { useToast } from '../../context/ToastContext';
import { api, ApiClientError } from '../../api/client';
import { fmt, parseGs } from '../../lib/format';

interface FondoCatalogo {
  id: string;
  nombre: string;
  tnaEsperada: number;
  riesgo: string;
  descripcion: string;
}

interface FondoHolding {
  id: string;
  fondoId: string;
  fondoNombre: string;
  tnaEsperada: number;
  montoInvertido: number;
  fechaInversion: string;
  estado: 'Activo' | 'Rescatado';
}

const card = { background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '20px', padding: '24px' } as const;

export default function FondosMutuos() {
  const { isRemote, refresh } = useBank();
  const { showToast } = useToast();

  const [catalogo, setCatalogo] = useState<FondoCatalogo[]>([]);
  const [holdings, setHoldings] = useState<FondoHolding[]>([]);
  const [selectedFondo, setSelectedFondo] = useState<string | null>(null);
  const [monto, setMonto] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [rescatandoId, setRescatandoId] = useState<string | null>(null);

  async function load() {
    try {
      const data = await api<{ catalogo: FondoCatalogo[]; holdings: FondoHolding[] }>('/api/productos/fondos');
      setCatalogo(data.catalogo);
      setHoldings(data.holdings);
    } catch {
      // catálogo vacío si falla
    }
  }

  useEffect(() => {
    if (isRemote) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRemote]);

  if (!isRemote) {
    return (
      <div style={{ ...card, textAlign: 'center', color: '#6B6473' }}>
        Los Fondos Mutuos necesitan el backend real conectado (<code>VITE_API_URL</code>). En el modo demo local no están disponibles.
      </div>
    );
  }

  const invertir = async () => {
    if (!selectedFondo) return;
    const montoNum = parseGs(monto);
    if (montoNum < 100000) return showToast('El monto mínimo es ₲ 100.000', 'error');

    setSubmitting(true);
    try {
      await api('/api/productos/fondos/invertir', { method: 'POST', body: { fondoId: selectedFondo, monto: montoNum } });
      showToast('Inversión realizada con éxito');
      setMonto('');
      setSelectedFondo(null);
      await Promise.all([load(), refresh()]);
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'No se pudo invertir', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const rescatar = async (id: string) => {
    setRescatandoId(id);
    try {
      const res = await api<{ ok: true; total: number; rendimiento: number }>(`/api/productos/fondos/${id}/rescatar`, { method: 'POST' });
      showToast(`Rescataste ${fmt(res.total, 'Gs')} (rendimiento ${fmt(res.rendimiento, 'Gs')})`);
      await Promise.all([load(), refresh()]);
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'No se pudo rescatar', 'error');
    } finally {
      setRescatandoId(null);
    }
  };

  const activos = holdings.filter((h) => h.estado === 'Activo');

  return (
    <div style={{ animation: 'kin .3s ease', display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '900px' }}>
      <div style={{ background: '#17121F', color: '#fff', borderRadius: '20px', padding: '24px' }}>
        <div style={{ fontWeight: 800, fontSize: '16px', marginBottom: '6px' }}>📊 Fondos Mutuos</div>
        <p style={{ fontSize: '13.5px', color: 'rgba(255,255,255,.65)', margin: 0 }}>Diversificá tu inversión en fondos administrados con distintos perfiles de riesgo.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '18px' }}>
        {catalogo.map((f) => (
          <div key={f.id} style={{ ...card, border: selectedFondo === f.id ? '2px solid #FF5A36' : '1px solid rgba(23,18,31,.07)', cursor: 'pointer' }} onClick={() => setSelectedFondo(f.id)}>
            <div style={{ fontWeight: 800, fontSize: '15px' }}>{f.nombre}</div>
            <div style={{ fontSize: '12px', color: '#6B6473', margin: '6px 0' }}>Riesgo {f.riesgo}</div>
            <div style={{ fontFamily: "'Sora'", fontSize: '26px', fontWeight: 800, color: '#159A6B' }}>{f.tnaEsperada}% TNA</div>
            <p style={{ fontSize: '12.5px', color: '#6B6473', margin: '8px 0 0' }}>{f.descripcion}</p>
          </div>
        ))}
      </div>

      {selectedFondo && (
        <div style={card}>
          <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '10px' }}>Invertir en {catalogo.find((f) => f.id === selectedFondo)?.nombre}</div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <input
              value={monto}
              onChange={(e) => setMonto(e.target.value)}
              placeholder="Monto mínimo ₲ 100.000"
              style={{ flex: 1, padding: '12px 14px', border: '1.5px solid rgba(23,18,31,.14)', borderRadius: '11px', fontSize: '14px' }}
            />
            <button
              onClick={invertir}
              disabled={submitting}
              style={{ background: '#FF5A36', border: 'none', color: '#fff', fontWeight: 700, padding: '0 22px', borderRadius: '11px', cursor: submitting ? 'default' : 'pointer', opacity: submitting ? 0.7 : 1 }}
            >
              {submitting ? '...' : 'Invertir'}
            </button>
          </div>
        </div>
      )}

      <div style={card}>
        <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '12px' }}>Mis inversiones</div>
        {activos.length === 0 ? (
          <div style={{ color: '#6B6473', fontSize: '13.5px', textAlign: 'center', padding: '16px 0' }}>Todavía no invertiste en ningún fondo.</div>
        ) : (
          activos.map((h) => (
            <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid rgba(23,18,31,.06)' }}>
              <div>
                <div style={{ fontWeight: 700 }}>{h.fondoNombre}</div>
                <div style={{ fontSize: '12.5px', color: '#6B6473' }}>{fmt(h.montoInvertido, 'Gs')} · TNA {h.tnaEsperada}%</div>
              </div>
              <button
                onClick={() => rescatar(h.id)}
                disabled={rescatandoId === h.id}
                style={{ background: '#FDF6F1', border: 'none', fontWeight: 700, fontSize: '12.5px', padding: '8px 14px', borderRadius: '9px', cursor: rescatandoId === h.id ? 'default' : 'pointer' }}
              >
                {rescatandoId === h.id ? '...' : 'Rescatar'}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
