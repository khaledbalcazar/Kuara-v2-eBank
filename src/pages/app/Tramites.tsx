import { useState } from 'react';
import { useBank } from '../../context/BankContext';
import { useToast } from '../../context/ToastContext';

export default function Tramites() {
  const { state, addTicketSoporte } = useBank();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'consultar' | 'solicitar'>('consultar');
  const [solicitudTipo, setSolicitudTipo] = useState<'Reposición Tarjeta' | 'Nueva Chequera' | 'Estado de Entrega' | 'Límites Especiales'>('Reposición Tarjeta');

  // Form states
  const [cardSelected, setCardSelected] = useState(state.cards?.[0]?.last4 || '');
  const [reason, setReason] = useState('');
  const [chequeraCant, setChequeraCant] = useState('25 Hojas');
  const [accSelected, setAccSelected] = useState(state.accounts?.[0]?.id || 'ca');
  const [desiredLimit, setDesiredLimit] = useState('');
  const [entregaRef, setEntregaRef] = useState('');

  const handleSubirTramite = (e: React.FormEvent) => {
    e.preventDefault();

    let detalle = '';
    if (solicitudTipo === 'Reposición Tarjeta') {
      if (!reason.trim()) {
        showToast('Por favor, ingresá el motivo del reemplazo', 'error');
        return;
      }
      detalle = `Reposición de Tarjeta terminada en *${cardSelected}*. Motivo: ${reason}`;
    } else if (solicitudTipo === 'Nueva Chequera') {
      const accTipo = state.accounts.find((a) => a.id === accSelected)?.tipo ?? 'Caja de ahorro';
      detalle = `Solicitud de Nueva Chequera de ${chequeraCant} para la cuenta *${accTipo}*.`;
    } else if (solicitudTipo === 'Límites Especiales') {
      if (!desiredLimit.trim() || !reason.trim()) {
        showToast('Completá todos los campos de límite y justificación', 'error');
        return;
      }
      detalle = `Solicitud de límite transaccional especial de ₲ ${Number(desiredLimit).toLocaleString('es-PY')}. Justificación: ${reason}`;
    } else if (solicitudTipo === 'Estado de Entrega') {
      if (!entregaRef.trim()) {
        showToast('Ingresá el identificador del producto o trámite anterior', 'error');
        return;
      }
      detalle = `Consulta de estado de entrega para producto con Ref: ${entregaRef}`;
    }

    addTicketSoporte({
      tipo: solicitudTipo,
      detalle
    });

    showToast(`Tu solicitud de ${solicitudTipo} fue ingresada con éxito 📥`);
    setActiveTab('consultar');

    // Reset forms
    setReason('');
    setDesiredLimit('');
    setEntregaRef('');
  };

  return (
    <div style={{ animation: 'kin .3s ease', maxWidth: '820px' }}>
      
      {/* Banner de Bienvenida */}
      <div style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '22px', padding: '30px', marginBottom: '22px' }}>
        <h2 style={{ fontFamily: "'Sora', sans-serif", fontSize: '24px', fontWeight: 800, color: 'var(--ink)' }}>
          Trámites y Consultas
        </h2>
        <p style={{ color: 'var(--muted)', fontSize: '14.5px', marginTop: '6px' }}>
          Realizá el seguimiento de tus gestiones de soporte o solicitá nuevos productos y servicios 100% digital.
        </p>
      </div>

      {/* Navegación por Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', background: '#e2e8f0', padding: '4px', borderRadius: '14px', maxWidth: '380px' }}>
        <button
          onClick={() => setActiveTab('consultar')}
          style={{
            flex: 1,
            background: activeTab === 'consultar' ? '#fff' : 'transparent',
            border: 'none',
            color: activeTab === 'consultar' ? 'var(--coral)' : 'var(--ink-soft)',
            fontWeight: 700,
            padding: '10px',
            borderRadius: '10px',
            fontSize: '13.5px',
            cursor: 'pointer',
            boxShadow: activeTab === 'consultar' ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
            transition: 'all 0.2s'
          }}
        >
          🔍 Consultar Trámites
        </button>
        <button
          onClick={() => setActiveTab('solicitar')}
          style={{
            flex: 1,
            background: activeTab === 'solicitar' ? '#fff' : 'transparent',
            border: 'none',
            color: activeTab === 'solicitar' ? 'var(--coral)' : 'var(--ink-soft)',
            fontWeight: 700,
            padding: '10px',
            borderRadius: '10px',
            fontSize: '13.5px',
            cursor: 'pointer',
            boxShadow: activeTab === 'solicitar' ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
            transition: 'all 0.2s'
          }}
        >
          📝 Iniciar Solicitud
        </button>
      </div>

      {/* Vista de CONSULTAR */}
      {activeTab === 'consultar' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          <div style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '20px', padding: '24px' }}>
            <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: '17px', fontWeight: 700, color: 'var(--ink)', marginBottom: '16px' }}>
              Historial de Gestiones y Reclamos (Tickets_Soporte)
            </h3>

            {(!state.ticketsSoporte || state.ticketsSoporte.length === 0) ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--muted)' }}>
                <span style={{ fontSize: '30px' }}>📂</span>
                <p style={{ marginTop: '10px', fontSize: '14px', fontWeight: 600 }}>No tenés solicitudes activas en este momento.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {state.ticketsSoporte.map((t) => {
                  const statusBg = t.estado === 'Resuelto' ? '#10b981' : t.estado === 'En Proceso' ? '#3b82f6' : '#f59e0b';
                  return (
                    <div
                      key={t.id}
                      style={{
                        background: '#f8fafc',
                        border: '1px solid var(--border)',
                        borderRadius: '16px',
                        padding: '16px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '11px', fontWeight: 800, background: 'rgba(23,18,31,0.06)', padding: '3px 8px', borderRadius: '6px', color: 'var(--ink-soft)' }}>
                            {t.id.toUpperCase()}
                          </span>
                          <span style={{ fontWeight: 700, fontSize: '14px', color: 'var(--ink)' }}>{t.tipo}</span>
                        </div>
                        <span style={{
                          fontSize: '11px',
                          fontWeight: 800,
                          color: '#fff',
                          background: statusBg,
                          padding: '4px 10px',
                          borderRadius: '99px',
                          textTransform: 'uppercase'
                        }}>
                          {t.estado}
                        </span>
                      </div>

                      <p style={{ fontSize: '13.5px', color: 'var(--ink-soft)', lineHeight: 1.5, margin: '4px 0' }}>
                        {t.detalle}
                      </p>

                      <div style={{ fontSize: '11px', color: 'var(--muted)' }}>
                        Fecha de solicitud: {new Date(t.fecha).toLocaleDateString('es-PY')} a las {new Date(t.fecha).toLocaleTimeString('es-PY', { hour: '2-digit', minute: '2-digit' })}
                      </div>

                      {t.comentarioAdmin && (
                        <div style={{
                          background: '#fff',
                          borderLeft: '4px solid #10b981',
                          padding: '10px 12px',
                          borderRadius: '0 12px 12px 0',
                          marginTop: '8px',
                          fontSize: '13px',
                          color: '#0f5132'
                        }}>
                          <strong>Respuesta del Analista:</strong> {t.comentarioAdmin}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Vista de SOLICITAR */}
      {activeTab === 'solicitar' && (
        <div style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '20px', padding: '24px' }}>
          <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: '17px', fontWeight: 700, color: 'var(--ink)', marginBottom: '18px' }}>
            Nueva Solicitud de Trámite o Reclamo
          </h3>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ fontSize: '13px', fontWeight: 700, color: '#3a3342' }}>Tipo de Servicio / Gestión</label>
            <select
              value={solicitudTipo}
              onChange={(e) => setSolicitudTipo(e.target.value as any)}
              style={{
                width: '100%',
                marginTop: '6px',
                padding: '12px 14px',
                border: '1.5px solid rgba(23,18,31,.14)',
                borderRadius: '12px',
                fontSize: '14px',
                fontWeight: 600,
                background: '#fff',
                color: '#17121F'
              }}
            >
              <option value="Reposición Tarjeta">Reposición de Tarjeta (Extravío/Daño)</option>
              <option value="Nueva Chequera">Nueva Chequera Corporativa</option>
              <option value="Límites Especiales">Límites Transaccionales Especiales</option>
              <option value="Estado de Entrega">Chequear Estado de Entrega</option>
            </select>
          </div>

          <form onSubmit={handleSubirTramite} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            {/* Formulario reposición */}
            {solicitudTipo === 'Reposición Tarjeta' && (
              <>
                <div>
                  <label style={{ fontSize: '13px', fontWeight: 700, color: '#3a3342' }}>Seleccioná la Tarjeta</label>
                  <select
                    value={cardSelected}
                    onChange={(e) => setCardSelected(e.target.value)}
                    style={{
                      width: '100%',
                      marginTop: '6px',
                      padding: '12px 14px',
                      border: '1.5px solid rgba(23,18,31,.14)',
                      borderRadius: '12px',
                      fontSize: '14px',
                      background: '#fff'
                    }}
                  >
                    {state.cards.map((c) => (
                      <option key={c.id} value={c.last4}>
                        {c.nombre} (*{c.last4}) - {c.tipo}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '13px', fontWeight: 700, color: '#3a3342' }}>Motivo de la reposición</label>
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Ej: Robo, extravío, daño físico de la tarjeta plástica..."
                    rows={3}
                    style={{
                      width: '100%',
                      marginTop: '6px',
                      padding: '12px 14px',
                      border: '1.5px solid rgba(23,18,31,.14)',
                      borderRadius: '12px',
                      fontSize: '14px',
                      background: '#fff'
                    }}
                  />
                </div>
              </>
            )}

            {/* Formulario Nueva Chequera */}
            {solicitudTipo === 'Nueva Chequera' && (
              <>
                <div>
                  <label style={{ fontSize: '13px', fontWeight: 700, color: '#3a3342' }}>Cantidad de Hojas</label>
                  <select
                    value={chequeraCant}
                    onChange={(e) => setChequeraCant(e.target.value)}
                    style={{
                      width: '100%',
                      marginTop: '6px',
                      padding: '12px 14px',
                      border: '1.5px solid rgba(23,18,31,.14)',
                      borderRadius: '12px',
                      fontSize: '14px',
                      background: '#fff'
                    }}
                  >
                    <option value="25 Hojas">25 Hojas (Común)</option>
                    <option value="50 Hojas">50 Hojas (Doble)</option>
                    <option value="100 Hojas">100 Hojas (Corporativa)</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '13px', fontWeight: 700, color: '#3a3342' }}>Cuenta Vinculada</label>
                  <select
                    value={accSelected}
                    onChange={(e) => setAccSelected(e.target.value)}
                    style={{
                      width: '100%',
                      marginTop: '6px',
                      padding: '12px 14px',
                      border: '1.5px solid rgba(23,18,31,.14)',
                      borderRadius: '12px',
                      fontSize: '14px',
                      background: '#fff'
                    }}
                  >
                    {state.accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.tipo} - {a.numero}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {/* Formulario Límites Especiales */}
            {solicitudTipo === 'Límites Especiales' && (
              <>
                <div>
                  <label style={{ fontSize: '13px', fontWeight: 700, color: '#3a3342' }}>Monto Máximo Diario Deseado (₲)</label>
                  <input
                    type="number"
                    value={desiredLimit}
                    onChange={(e) => setDesiredLimit(e.target.value)}
                    placeholder="Ej: 50000000"
                    style={{
                      width: '100%',
                      marginTop: '6px',
                      padding: '12px 14px',
                      border: '1.5px solid rgba(23,18,31,.14)',
                      borderRadius: '12px',
                      fontSize: '14px',
                      background: '#fff'
                    }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '13px', fontWeight: 700, color: '#3a3342' }}>Justificación / Motivo</label>
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Ej: Pago de salarios de personal o compra de insumos de fin de año..."
                    rows={3}
                    style={{
                      width: '100%',
                      marginTop: '6px',
                      padding: '12px 14px',
                      border: '1.5px solid rgba(23,18,31,.14)',
                      borderRadius: '12px',
                      fontSize: '14px',
                      background: '#fff'
                    }}
                  />
                </div>
              </>
            )}

            {/* Formulario Estado de Entrega */}
            {solicitudTipo === 'Estado de Entrega' && (
              <>
                <div>
                  <label style={{ fontSize: '13px', fontWeight: 700, color: '#3a3342' }}>ID de Producto / Trámite Anterior</label>
                  <input
                    type="text"
                    value={entregaRef}
                    onChange={(e) => setEntregaRef(e.target.value)}
                    placeholder="Ej: TRK-92841"
                    style={{
                      width: '100%',
                      marginTop: '6px',
                      padding: '12px 14px',
                      border: '1.5px solid rgba(23,18,31,.14)',
                      borderRadius: '12px',
                      fontSize: '14px',
                      background: '#fff'
                    }}
                  />
                </div>
                <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '12px', borderRadius: '12px', fontSize: '12.5px', color: '#166534' }}>
                  ℹ️ Podrás consultar con el identificador del courrier DHL/AEX provisto en las alertas de tu celular.
                </div>
              </>
            )}

            <button
              type="submit"
              style={{
                background: 'var(--coral)',
                border: 'none',
                color: '#fff',
                fontWeight: 700,
                fontSize: '15px',
                padding: '14px',
                borderRadius: '12px',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(227, 6, 19, 0.15)',
                marginTop: '10px'
              }}
            >
              Confirmar Solicitud
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
