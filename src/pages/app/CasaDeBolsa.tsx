import { useEffect, useState } from 'react';
import { useBank } from '../../context/BankContext';
import { useToast } from '../../context/ToastContext';
import { api, ApiClientError } from '../../api/client';
import { fmt } from '../../lib/format';

interface Instrumento {
  id: string;
  nombre: string;
  precioActual: number;
  moneda: 'Gs' | 'USD';
}

interface Posicion {
  id: string;
  instrumentoId: string;
  instrumentoNombre: string;
  cantidad: number;
  precioCompra: number;
  fechaCompra: string;
  estado: 'Activa' | 'Vendida';
}

const card = { background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '20px', padding: '24px' } as const;

export default function CasaDeBolsa() {
  const { isRemote, refresh } = useBank();
  const { showToast } = useToast();

  const [catalogo, setCatalogo] = useState<Instrumento[]>([]);
  const [posiciones, setPosiciones] = useState<Posicion[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [cantidad, setCantidad] = useState('1');
  const [submitting, setSubmitting] = useState(false);
  const [vendiendoId, setVendiendoId] = useState<string | null>(null);

  async function load() {
    try {
      const data = await api<{ catalogo: Instrumento[]; posiciones: Posicion[] }>('/api/productos/bolsa');
      setCatalogo(data.catalogo);
      setPosiciones(data.posiciones);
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
        Casa de Bolsa necesita el backend real conectado (<code>VITE_API_URL</code>). En el modo demo local no está disponible.
      </div>
    );
  }

  const instrumentoSeleccionado = catalogo.find((i) => i.id === selected);
  const cantidadNum = parseFloat(cantidad) || 0;

  const comprar = async () => {
    if (!selected || cantidadNum <= 0) return showToast('Ingresá una cantidad válida', 'error');
    setSubmitting(true);
    try {
      await api('/api/productos/bolsa/comprar', { method: 'POST', body: { instrumentoId: selected, cantidad: cantidadNum } });
      showToast('Compra realizada con éxito');
      setSelected(null);
      setCantidad('1');
      await Promise.all([load(), refresh()]);
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'No se pudo comprar', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const vender = async (id: string) => {
    setVendiendoId(id);
    try {
      const res = await api<{ ok: true; total: number; precioActual: number }>(`/api/productos/bolsa/${id}/vender`, { method: 'POST' });
      showToast(`Vendiste por ${fmt(res.total, 'Gs')}`);
      await Promise.all([load(), refresh()]);
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'No se pudo vender', 'error');
    } finally {
      setVendiendoId(null);
    }
  };

  const activas = posiciones.filter((p) => p.estado === 'Activa');

  return (
    <div style={{ animation: 'kin .3s ease', display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '900px' }}>
      <div style={{ background: '#17121F', color: '#fff', borderRadius: '20px', padding: '24px' }}>
        <div style={{ fontWeight: 800, fontSize: '16px', marginBottom: '6px' }}>📈 Casa de Bolsa</div>
        <p style={{ fontSize: '13.5px', color: 'rgba(255,255,255,.65)', margin: 0 }}>
          Comprá y vendé bonos y otros instrumentos. Precio simulado, actualizado día a día.
        </p>
      </div>

      <div style={card}>
        <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '12px' }}>Instrumentos disponibles</div>
        {catalogo.map((i) => (
          <div
            key={i.id}
            onClick={() => setSelected(i.id)}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '12px 14px',
              borderRadius: '12px',
              marginBottom: '8px',
              cursor: 'pointer',
              background: selected === i.id ? '#FDF6F1' : 'transparent',
              border: selected === i.id ? '1.5px solid #FF5A36' : '1.5px solid transparent',
            }}
          >
            <div style={{ fontWeight: 700 }}>{i.nombre}</div>
            <div style={{ fontWeight: 800, fontFamily: "'Sora'" }}>{fmt(i.precioActual, i.moneda)}</div>
          </div>
        ))}
      </div>

      {selected && (
        <div style={card}>
          <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '10px' }}>Comprar {instrumentoSeleccionado?.nombre}</div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={cantidad}
              onChange={(e) => setCantidad(e.target.value)}
              style={{ width: '120px', padding: '12px 14px', border: '1.5px solid rgba(23,18,31,.14)', borderRadius: '11px', fontSize: '14px' }}
            />
            <span style={{ color: '#6B6473', fontSize: '13.5px' }}>
              Total estimado: <strong style={{ color: '#17121F' }}>{fmt((instrumentoSeleccionado?.precioActual ?? 0) * cantidadNum, instrumentoSeleccionado?.moneda ?? 'Gs')}</strong>
            </span>
            <button
              onClick={comprar}
              disabled={submitting}
              style={{ marginLeft: 'auto', background: '#FF5A36', border: 'none', color: '#fff', fontWeight: 700, padding: '0 22px', height: '44px', borderRadius: '11px', cursor: submitting ? 'default' : 'pointer', opacity: submitting ? 0.7 : 1 }}
            >
              {submitting ? '...' : 'Comprar'}
            </button>
          </div>
        </div>
      )}

      <div style={card}>
        <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '12px' }}>Mis posiciones</div>
        {activas.length === 0 ? (
          <div style={{ color: '#6B6473', fontSize: '13.5px', textAlign: 'center', padding: '16px 0' }}>Todavía no tenés posiciones activas.</div>
        ) : (
          activas.map((p) => (
            <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid rgba(23,18,31,.06)' }}>
              <div>
                <div style={{ fontWeight: 700 }}>{p.instrumentoNombre}</div>
                <div style={{ fontSize: '12.5px', color: '#6B6473' }}>{p.cantidad} unidades · compradas a {fmt(p.precioCompra, 'Gs')}</div>
              </div>
              <button
                onClick={() => vender(p.id)}
                disabled={vendiendoId === p.id}
                style={{ background: '#FDF6F1', border: 'none', fontWeight: 700, fontSize: '12.5px', padding: '8px 14px', borderRadius: '9px', cursor: vendiendoId === p.id ? 'default' : 'pointer' }}
              >
                {vendiendoId === p.id ? '...' : 'Vender'}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
