import { useEffect, useState } from 'react';
import { useBank } from '../../context/BankContext';
import { useToast } from '../../context/ToastContext';
import { api, ApiClientError } from '../../api/client';
import { fmt } from '../../lib/format';

interface Poliza {
  id: string;
  nombre: string;
  primaMensual: number;
  descripcion: string;
}

interface PolizaContratada {
  id: string;
  polizaId: string;
  polizaNombre: string;
  primaMensual: number;
  fechaContratacion: string;
  estado: 'Activa' | 'Cancelada';
}

const card = { background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '20px', padding: '24px' } as const;

const ICONS: Record<string, string> = { auto: '🚗', hogar: '🏠', vida: '❤️', celular: '📱' };

export default function Seguros() {
  const { isRemote, refresh } = useBank();
  const { showToast } = useToast();

  const [catalogo, setCatalogo] = useState<Poliza[]>([]);
  const [polizas, setPolizas] = useState<PolizaContratada[]>([]);
  const [contratandoId, setContratandoId] = useState<string | null>(null);
  const [cancelandoId, setCancelandoId] = useState<string | null>(null);

  async function load() {
    try {
      const data = await api<{ catalogo: Poliza[]; polizas: PolizaContratada[] }>('/api/productos/seguros');
      setCatalogo(data.catalogo);
      setPolizas(data.polizas);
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
        Seguros necesita el backend real conectado (<code>VITE_API_URL</code>). En el modo demo local no está disponible.
      </div>
    );
  }

  const activas = polizas.filter((p) => p.estado === 'Activa');
  const yaContratada = (polizaId: string) => activas.some((p) => p.polizaId === polizaId);

  const contratar = async (polizaId: string) => {
    setContratandoId(polizaId);
    try {
      await api('/api/productos/seguros/contratar', { method: 'POST', body: { polizaId } });
      showToast('Póliza contratada con éxito');
      await Promise.all([load(), refresh()]);
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'No se pudo contratar', 'error');
    } finally {
      setContratandoId(null);
    }
  };

  const cancelar = async (id: string) => {
    setCancelandoId(id);
    try {
      await api(`/api/productos/seguros/${id}/cancelar`, { method: 'POST' });
      showToast('Póliza cancelada');
      await load();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'No se pudo cancelar', 'error');
    } finally {
      setCancelandoId(null);
    }
  };

  return (
    <div style={{ animation: 'kin .3s ease', display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '900px' }}>
      <div style={{ background: '#17121F', color: '#fff', borderRadius: '20px', padding: '24px' }}>
        <div style={{ fontWeight: 800, fontSize: '16px', marginBottom: '6px' }}>🛡️ Seguros</div>
        <p style={{ fontSize: '13.5px', color: 'rgba(255,255,255,.65)', margin: 0 }}>Contratá coberturas desde la app. Se debita la primera cuota al confirmar.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '18px' }}>
        {catalogo.map((p) => {
          const activa = yaContratada(p.id);
          return (
            <div key={p.id} style={card}>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '10px' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: '#FDF6F1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>{ICONS[p.id] ?? '🛡️'}</div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '15px' }}>{p.nombre}</div>
                  <div style={{ fontSize: '13px', color: '#6B6473' }}>{fmt(p.primaMensual, 'Gs')}/mes</div>
                </div>
              </div>
              <p style={{ fontSize: '13px', color: '#6B6473', margin: '0 0 14px' }}>{p.descripcion}</p>
              {activa ? (
                <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#159A6B', background: 'rgba(21,154,107,.1)', padding: '6px 12px', borderRadius: '8px' }}>Activa</span>
              ) : (
                <button
                  onClick={() => contratar(p.id)}
                  disabled={contratandoId === p.id}
                  style={{ background: '#FF5A36', border: 'none', color: '#fff', fontWeight: 700, fontSize: '13px', padding: '10px 18px', borderRadius: '10px', cursor: contratandoId === p.id ? 'default' : 'pointer' }}
                >
                  {contratandoId === p.id ? 'Contratando…' : 'Contratar'}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {activas.length > 0 && (
        <div style={card}>
          <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '12px' }}>Mis pólizas activas</div>
          {activas.map((p) => (
            <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid rgba(23,18,31,.06)' }}>
              <div>
                <div style={{ fontWeight: 700 }}>{p.polizaNombre}</div>
                <div style={{ fontSize: '12.5px', color: '#6B6473' }}>{fmt(p.primaMensual, 'Gs')}/mes</div>
              </div>
              <button
                onClick={() => cancelar(p.id)}
                disabled={cancelandoId === p.id}
                style={{ background: 'none', border: '1.5px solid rgba(23,18,31,.14)', fontWeight: 700, fontSize: '12.5px', padding: '7px 13px', borderRadius: '9px', cursor: cancelandoId === p.id ? 'default' : 'pointer' }}
              >
                {cancelandoId === p.id ? '...' : 'Cancelar'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
