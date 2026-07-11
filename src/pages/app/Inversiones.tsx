import { useState } from 'react';
import { useBank, type PlazoFijo, type ReceiptData } from '../../context/BankContext';
import { fmt, fmtDate, fmtInputGs, parseGs } from '../../lib/format';
import { interesPlazoFijo } from '../../lib/finance';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/ui/Modal';
import ReceiptModal from '../../components/ReceiptModal';
import { downloadCdaCertificate } from '../../lib/cdaCertificate';

const TASAS: Record<number, number> = { 30: 12.5, 90: 15, 180: 17.5 };

export default function Inversiones() {
  const { state, createPlazoFijo, rescatarPlazo } = useBank();
  const { showToast } = useToast();
  const [nuevoOpen, setNuevoOpen] = useState(false);
  const [monto, setMonto] = useState('');
  const [dias, setDias] = useState(180);
  const [rescatePf, setRescatePf] = useState<PlazoFijo | null>(null);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [pfToken, setPfToken] = useState('');
  const [constituyendo, setConstituyendo] = useState(false);
  const [rescatando, setRescatando] = useState(false);

  const activos = state.plazos.filter((p) => p.estado === 'Activo');
  const totalInvertido = activos.reduce((s, p) => s + p.monto, 0);
  const rendimiento = activos.reduce((s, p) => s + interesPlazoFijo(p.monto, p.tna, p.dias), 0);
  const tnaPromedio = totalInvertido > 0 ? activos.reduce((s, p) => s + p.tna * p.monto, 0) / totalInvertido : 0;

  const montoNum = parseGs(monto);
  const interesNuevo = interesPlazoFijo(montoNum, TASAS[dias], dias);

  const constituir = async () => {
    if (!state.autoToken && !pfToken.trim()) {
      showToast('Ingresá tu Token de Seguridad de 6 dígitos para autorizar', 'error');
      return;
    }
    setConstituyendo(true);
    const res = await createPlazoFijo({ monto: montoNum, dias, tna: TASAS[dias], token: state.autoToken ? undefined : pfToken });
    setConstituyendo(false);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    setNuevoOpen(false);
    setMonto('');
    setPfToken('');
    setReceipt(res.receipt);
  };

  const confirmarRescate = async () => {
    if (!rescatePf) return;
    setRescatando(true);
    const res = await rescatarPlazo(rescatePf.id);
    setRescatando(false);
    setRescatePf(null);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    setReceipt(res.receipt);
  };

  return (
    <div style={{ animation: 'kin .3s ease' }}>
      <div className="k-grid3" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '18px', marginBottom: '22px' }}>
        {[
          ['Total invertido', fmt(totalInvertido, 'Gs'), '#17121F'],
          ['Rendimiento proyectado', '+' + fmt(rendimiento, 'Gs'), '#159A6B'],
          ['TNA promedio', tnaPromedio.toLocaleString('es-PY', { maximumFractionDigits: 1 }) + '%', '#FF5A36'],
        ].map((s, i) => (
          <div key={i} style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '18px', padding: '24px' }}>
            <div style={{ fontSize: '13.5px', color: '#6B6473' }}>{s[0]}</div>
            <div style={{ fontFamily: "'Sora'", fontSize: '28px', fontWeight: 800, color: s[2], marginTop: '6px' }}>{s[1]}</div>
          </div>
        ))}
      </div>
      <div className="k-app2" style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '22px' }}>
        <div style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '22px', padding: '26px' }}>
          <div style={{ fontWeight: 700, fontSize: '16px', marginBottom: '16px' }}>Mis plazos fijos</div>
          {state.plazos.length === 0 && <div style={{ color: '#6B6473', fontSize: '14.5px', padding: '20px 0', textAlign: 'center' }}>Todavía no tenés plazos fijos.</div>}
          {state.plazos.map((p, i) => {
            const vencido = Date.now() >= p.vence;
            return (
              <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '16px 0', borderBottom: i < state.plazos.length - 1 ? '1px solid rgba(23,18,31,.06)' : 'none' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: '#FDF6F1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>📈</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800, fontSize: '16px' }}>{fmt(p.monto, 'Gs')}</div>
                  <div style={{ fontSize: '13px', color: '#6B6473' }}>
                    {p.dias} días · TNA {p.tna.toLocaleString('es-PY')}% · Vence {fmtDate(p.vence)}
                  </div>
                </div>
                {p.estado === 'Activo' ? (
                  <>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#159A6B', background: 'rgba(21,154,107,.1)', padding: '5px 11px', borderRadius: '8px' }}>
                      {vencido ? 'Vencido' : 'Activo'}
                    </span>
                    <button
                      onClick={() => downloadCdaCertificate(p, state.profile.nombre, state.profile.doc)}
                      title="Generar certificado CDA"
                      style={{ background: '#FDF6F1', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '12.5px', padding: '8px 11px', borderRadius: '9px' }}
                    >
                      📄 CDA
                    </button>
                    <button
                      onClick={() => setRescatePf(p)}
                      style={{ background: '#FDF6F1', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '12.5px', padding: '8px 13px', borderRadius: '9px' }}
                    >
                      {vencido ? 'Cobrar' : 'Rescatar'}
                    </button>
                  </>
                ) : (
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#6B6473', background: '#FDF6F1', padding: '5px 11px', borderRadius: '8px' }}>{p.estado}</span>
                )}
              </div>
            );
          })}
        </div>
        <div style={{ background: '#17121F', color: '#fff', borderRadius: '22px', padding: '26px' }}>
          <div style={{ fontWeight: 700, fontSize: '16px', marginBottom: '6px' }}>Nuevo plazo fijo</div>
          <p style={{ fontSize: '13.5px', color: 'rgba(255,255,255,.6)', margin: '0 0 18px' }}>Desde ₲ 500.000. Constituilo en segundos.</p>
          <div style={{ background: 'rgba(255,255,255,.08)', borderRadius: '14px', padding: '18px', marginBottom: '16px' }}>
            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,.6)' }}>Mejor tasa 180 días</div>
            <div style={{ fontFamily: "'Sora'", fontSize: '34px', fontWeight: 800, color: '#FF5A36' }}>17,5%</div>
          </div>
          <button
            onClick={() => setNuevoOpen(true)}
            style={{ width: '100%', background: '#FF5A36', border: 'none', cursor: 'pointer', color: '#fff', fontWeight: 700, fontSize: '15px', padding: '14px', borderRadius: '12px' }}
          >
            Constituir plazo fijo
          </button>
        </div>
      </div>

      {nuevoOpen && (
        <Modal onClose={() => setNuevoOpen(false)} width={440}>
          <h3 style={{ fontFamily: "'Sora'", fontSize: '22px', fontWeight: 800, margin: '0 0 18px' }}>Constituir plazo fijo</h3>
          <label style={{ fontSize: '13px', fontWeight: 700, color: '#3a3342' }}>Monto (mínimo ₲ 500.000)</label>
          <input
            value={monto}
            onChange={(e) => setMonto(fmtInputGs(e.target.value))}
            placeholder="500.000"
            inputMode="numeric"
            style={{ width: '100%', margin: '7px 0 16px', padding: '13px 15px', border: '1.5px solid rgba(23,18,31,.14)', borderRadius: '12px', fontSize: '15px' }}
          />
          <label style={{ fontSize: '13px', fontWeight: 700, color: '#3a3342' }}>Plazo</label>
          <div style={{ display: 'flex', gap: '10px', margin: '8px 0 18px' }}>
            {Object.entries(TASAS).map(([d, tna]) => (
              <div
                key={d}
                onClick={() => setDias(Number(d))}
                style={{
                  flex: 1,
                  textAlign: 'center',
                  padding: '13px 6px',
                  borderRadius: '12px',
                  border: dias === Number(d) ? '2px solid #FF5A36' : '1.5px solid rgba(23,18,31,.12)',
                  cursor: 'pointer',
                }}
              >
                <div style={{ fontWeight: 800, fontSize: '15px' }}>{d} días</div>
                <div style={{ fontSize: '12.5px', color: '#FF5A36', fontWeight: 700 }}>{tna.toLocaleString('es-PY')}% TNA</div>
              </div>
            ))}
          </div>
          <div style={{ background: '#FDF6F1', borderRadius: '14px', padding: '16px 18px', marginBottom: '18px', fontSize: '13.5px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0' }}>
              <span style={{ color: '#6B6473' }}>Interés estimado</span>
              <span style={{ fontWeight: 800, color: '#159A6B' }}>+{fmt(interesNuevo, 'Gs')}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0' }}>
              <span style={{ color: '#6B6473' }}>Cobrás al vencimiento</span>
              <span style={{ fontWeight: 800 }}>{fmt(montoNum + interesNuevo, 'Gs')}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0' }}>
              <span style={{ color: '#6B6473' }}>Fecha de vencimiento</span>
              <span style={{ fontWeight: 800 }}>{fmtDate(Date.now() + dias * 86400000)}</span>
            </div>
          </div>
          <div 
            style={{ 
              background: state.autoToken ? '#F0FDF4' : '#FFF5F2', 
              border: state.autoToken ? '1.5px solid rgba(16,185,129,0.25)' : '1.5px solid rgba(255,90,54,0.15)', 
              padding: '12px 14px', 
              borderRadius: '12px', 
              marginBottom: '18px',
              transition: 'all 0.2s'
            }}
          >
            <label htmlFor="pf-token-input" style={{ display: 'block', fontSize: '12.5px', fontWeight: 800, color: state.autoToken ? '#10b981' : '#FF5A36', marginBottom: '6px' }}>
              {state.autoToken ? '⚡ Firma Rápida (Autorización Automática)' : '🔒 Token Seguro de Operación'}
            </label>
            <input
              id="pf-token-input"
              type="text"
              maxLength={6}
              placeholder={state.autoToken ? "AUTOMÁTICO" : "Ingresá los 6 dígitos del token"}
              value={state.autoToken ? "AUTOMÁTICO" : pfToken}
              disabled={state.autoToken}
              onChange={(e) => setPfToken(e.target.value.replace(/[^0-9]/g, ''))}
              style={{
                width: '100%',
                background: state.autoToken ? '#E8F5E9' : '#fff',
                border: state.autoToken ? '1.5px solid #10b981' : '1.5px solid rgba(255,90,54,0.3)',
                borderRadius: '10px',
                padding: '10px 14px',
                fontSize: '14.5px',
                textAlign: 'center',
                fontWeight: 800,
                color: state.autoToken ? '#0f5132' : '#17121F',
                letterSpacing: state.autoToken ? '1px' : '3px',
              }}
              required={!state.autoToken}
            />
          </div>

          <button
            onClick={constituir}
            disabled={constituyendo}
            style={{ width: '100%', background: '#FF5A36', border: 'none', cursor: constituyendo ? 'default' : 'pointer', opacity: constituyendo ? 0.7 : 1, color: '#fff', fontWeight: 700, fontSize: '15px', padding: '14px', borderRadius: '12px' }}
          >
            {constituyendo ? 'Procesando…' : `Confirmar y debitar ${montoNum > 0 ? fmt(montoNum, 'Gs') : ''}`}
          </button>
        </Modal>
      )}

      {rescatePf && (
        <Modal onClose={() => setRescatePf(null)} width={420}>
          {(() => {
            const vencido = Date.now() >= rescatePf.vence;
            const interes = vencido ? interesPlazoFijo(rescatePf.monto, rescatePf.tna, rescatePf.dias) : 0;
            return (
              <>
                <h3 style={{ fontFamily: "'Sora'", fontSize: '22px', fontWeight: 800, margin: '0 0 10px' }}>{vencido ? 'Cobrar plazo fijo' : 'Rescate anticipado'}</h3>
                <p style={{ fontSize: '14px', color: '#6B6473', lineHeight: 1.6, margin: '0 0 18px' }}>
                  {vencido
                    ? 'Tu plazo fijo ya venció. Se acreditará el capital más los intereses ganados en tu Caja de ahorro.'
                    : 'Si rescatás antes del vencimiento recuperás el capital, pero perdés los intereses generados. ¿Querés continuar?'}
                </p>
                <div style={{ background: '#FDF6F1', borderRadius: '14px', padding: '16px 18px', marginBottom: '18px', textAlign: 'center' }}>
                  <div style={{ fontSize: '13px', color: '#6B6473' }}>Se acredita en tu cuenta</div>
                  <div style={{ fontFamily: "'Sora'", fontSize: '28px', fontWeight: 800 }}>{fmt(rescatePf.monto + interes, 'Gs')}</div>
                </div>
                <button
                  onClick={confirmarRescate}
                  disabled={rescatando}
                  style={{ width: '100%', background: '#FF5A36', border: 'none', cursor: rescatando ? 'default' : 'pointer', opacity: rescatando ? 0.7 : 1, color: '#fff', fontWeight: 700, fontSize: '15px', padding: '14px', borderRadius: '12px' }}
                >
                  {rescatando ? 'Procesando…' : vencido ? 'Cobrar ahora' : 'Rescatar igual'}
                </button>
                <button
                  onClick={() => setRescatePf(null)}
                  style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', color: '#6B6473', fontWeight: 600, fontSize: '13.5px', padding: '12px', marginTop: '4px' }}
                >
                  Cancelar
                </button>
              </>
            );
          })()}
        </Modal>
      )}

      {receipt && <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />}
    </div>
  );
}
