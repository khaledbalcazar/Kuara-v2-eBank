import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { useBank, type ReceiptData } from '../../context/BankContext';
import { fmt, fmtInputGs, parseGs } from '../../lib/format';
import { hashCode } from '../../lib/finance';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/ui/Modal';
import ReceiptModal from '../../components/ReceiptModal';

const MERCHANTS = ['Café Martínez — Villa Morra', 'Biggie Express — Centro', 'Estación Puma — Aviadores', 'Farmacenter — Shopping del Sol', 'Lido Bar — Palma', 'Panadería San Miguel'];

export default function Qr() {
  const { state, qrPay } = useBank();
  const { showToast } = useToast();
  const gsAccount = state.accounts.find((a) => a.cur === 'Gs') ?? state.accounts[0];
  const alias = (state.profile.email || state.profile.doc || 'kuara.user').split('@')[0].toLowerCase();

  // ---- Mi QR para cobrar (generado de verdad) ----
  const [cobrarMonto, setCobrarMonto] = useState('');
  const [qrUrl, setQrUrl] = useState('');
  const payload = useMemo(() => {
    const monto = parseGs(cobrarMonto);
    return JSON.stringify({ v: 1, tipo: 'kuara-cobro', alias, nombre: state.profile.nombre, cuenta: gsAccount?.numero ?? '', ...(monto > 0 ? { monto, moneda: 'PYG' } : {}) });
  }, [cobrarMonto, state.profile.nombre, alias, gsAccount?.numero]);

  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(payload, { width: 420, margin: 1, color: { dark: '#17121F', light: '#ffffff' } })
      .then((url) => {
        if (alive) setQrUrl(url);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [payload]);

  const compartir = async () => {
    try {
      await navigator.clipboard.writeText(payload);
      showToast('Datos del QR copiados al portapapeles');
    } catch {
      showToast('QR listo para compartir');
    }
  };

  // ---- Pagar escaneando (simulado) ----
  const [scanning, setScanning] = useState(false);
  const [codigo, setCodigo] = useState('');
  const [cobro, setCobro] = useState<{ merchant: string; amount: number } | null>(null);
  const [payFrom, setPayFrom] = useState(() => state.accounts[0]?.id ?? '');
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [payingQr, setPayingQr] = useState(false);

  const escanear = () => {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      const merchant = MERCHANTS[Math.floor(Math.random() * MERCHANTS.length)];
      const amount = (250 + Math.floor(Math.random() * 4250)) * 100;
      setCobro({ merchant, amount });
    }, 1600);
  };

  const usarCodigo = () => {
    const code = codigo.trim().toUpperCase();
    if (code.length < 4) {
      showToast('Ingresá el código del comercio (mín. 4 caracteres)', 'error');
      return;
    }
    const h = hashCode(code);
    setCobro({ merchant: MERCHANTS[h % MERCHANTS.length], amount: (300 + (h % 4000)) * 100 });
    setCodigo('');
  };

  const pagar = async () => {
    if (!cobro) return;
    setPayingQr(true);
    const res = await qrPay({ merchant: cobro.merchant, amount: cobro.amount, fromId: payFrom });
    setPayingQr(false);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    setCobro(null);
    setReceipt(res.receipt);
  };

  return (
    <div style={{ animation: 'kin .3s ease', maxWidth: '840px' }}>
      <div className="k-app2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '22px' }}>
        <div style={{ background: '#17121F', color: '#fff', borderRadius: '24px', padding: '34px', textAlign: 'center' }}>
          <div style={{ fontWeight: 700, fontSize: '17px', marginBottom: '4px' }}>Mi QR para cobrar</div>
          <p style={{ fontSize: '13.5px', color: 'rgba(255,255,255,.55)', margin: '0 0 18px' }}>Mostralo para recibir pagos al instante</p>
          <div style={{ background: '#fff', borderRadius: '20px', padding: '16px', display: 'inline-block' }}>
            {qrUrl ? (
              <img src={qrUrl} alt="QR de cobro Kuara" style={{ width: '190px', height: '190px', display: 'block' }} />
            ) : (
              <div style={{ width: '190px', height: '190px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ width: '30px', height: '30px', border: '3px solid rgba(23,18,31,.15)', borderTopColor: '#FF5A36', borderRadius: '50%', animation: 'kspin .8s linear infinite' }} />
              </div>
            )}
          </div>
          <div style={{ margin: '16px auto 0', maxWidth: '230px' }}>
            <input
              value={cobrarMonto}
              onChange={(e) => setCobrarMonto(fmtInputGs(e.target.value))}
              placeholder="Monto opcional (₲)"
              inputMode="numeric"
              style={{
                width: '100%',
                padding: '11px 14px',
                border: '1.5px solid rgba(255,255,255,.2)',
                background: 'rgba(255,255,255,.08)',
                color: '#fff',
                borderRadius: '11px',
                fontSize: '14px',
                textAlign: 'center',
              }}
            />
            <div style={{ fontSize: '11.5px', color: 'rgba(255,255,255,.45)', marginTop: '6px' }}>
              {parseGs(cobrarMonto) > 0 ? 'El QR pide exactamente ' + fmt(parseGs(cobrarMonto), 'Gs') : 'Sin monto: quien escanea elige cuánto pagar'}
            </div>
          </div>
          <div style={{ fontFamily: "'Sora'", fontWeight: 800, fontSize: '20px', marginTop: '14px' }}>{state.profile.nombre}</div>
          <div style={{ fontSize: '13px', color: 'rgba(255,255,255,.5)' }}>Alias: {alias}</div>
          <button
            onClick={compartir}
            style={{ background: '#FF5A36', border: 'none', cursor: 'pointer', color: '#fff', fontWeight: 700, fontSize: '14px', padding: '11px 22px', borderRadius: '11px', marginTop: '16px' }}
          >
            Compartir QR
          </button>
        </div>
        <div style={{ background: '#fff', border: '1px solid rgba(23,18,31,.07)', borderRadius: '24px', padding: '30px' }}>
          <div style={{ fontWeight: 700, fontSize: '17px', marginBottom: '18px' }}>Pagar escaneando</div>
          <div style={{ border: '2px dashed rgba(23,18,31,.18)', borderRadius: '18px', padding: '40px 20px', textAlign: 'center', marginBottom: '20px', minHeight: '150px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            {scanning ? (
              <>
                <div style={{ width: '38px', height: '38px', border: '4px solid rgba(23,18,31,.12)', borderTopColor: '#FF5A36', borderRadius: '50%', animation: 'kspin .8s linear infinite', marginBottom: '14px' }} />
                <div style={{ fontSize: '14px', color: '#6B6473', fontWeight: 600 }}>Buscando código QR…</div>
              </>
            ) : (
              <>
                <div style={{ fontSize: '44px', marginBottom: '10px' }}>▦</div>
                <div style={{ fontSize: '14px', color: '#6B6473' }}>Apuntá tu cámara al QR del comercio</div>
              </>
            )}
          </div>
          <button
            onClick={escanear}
            disabled={scanning}
            style={{ width: '100%', background: '#FF5A36', border: 'none', cursor: scanning ? 'default' : 'pointer', opacity: scanning ? 0.6 : 1, color: '#fff', fontWeight: 700, fontSize: '15px', padding: '14px', borderRadius: '12px', marginBottom: '14px' }}
          >
            {scanning ? 'Escaneando…' : 'Escanear QR'}
          </button>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              value={codigo}
              onChange={(e) => setCodigo(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && usarCodigo()}
              placeholder="Código del comercio (ej: KUARA-482)"
              style={{ flex: 1, padding: '12px 14px', border: '1.5px solid rgba(23,18,31,.14)', borderRadius: '12px', fontSize: '14px' }}
            />
            <button
              onClick={usarCodigo}
              style={{ background: '#FDF6F1', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '14px', padding: '12px 18px', borderRadius: '12px' }}
            >
              Usar
            </button>
          </div>
        </div>
      </div>

      {cobro && (
        <Modal onClose={() => setCobro(null)} width={420}>
          <div style={{ textAlign: 'center', marginBottom: '18px' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: '#FDF6F1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '26px', margin: '0 auto 12px' }}>🏪</div>
            <div style={{ fontWeight: 700, fontSize: '16px' }}>{cobro.merchant}</div>
            <div style={{ fontSize: '13px', color: '#6B6473', marginTop: '2px' }}>te está cobrando</div>
            <div style={{ fontFamily: "'Sora'", fontSize: '38px', fontWeight: 800, marginTop: '6px' }}>{fmt(cobro.amount, 'Gs')}</div>
          </div>
          <label style={{ fontSize: '13px', fontWeight: 700, color: '#3a3342' }}>Pagar desde</label>
          <select
            value={payFrom}
            onChange={(e) => setPayFrom(e.target.value)}
            style={{ width: '100%', margin: '7px 0 18px', padding: '13px 15px', border: '1.5px solid rgba(23,18,31,.14)', borderRadius: '12px', fontSize: '15px', background: '#fff' }}
          >
            {state.accounts
              .filter((a) => a.cur === 'Gs')
              .map((a) => (
                <option key={a.id} value={a.id}>
                  {a.tipo} — {fmt(a.saldo, a.cur)}
                </option>
              ))}
          </select>
          <button
            onClick={pagar}
            disabled={payingQr}
            style={{ width: '100%', background: '#FF5A36', border: 'none', cursor: payingQr ? 'default' : 'pointer', opacity: payingQr ? 0.7 : 1, color: '#fff', fontWeight: 700, fontSize: '15px', padding: '14px', borderRadius: '12px' }}
          >
            {payingQr ? 'Procesando…' : 'Confirmar pago'}
          </button>
          <button
            onClick={() => setCobro(null)}
            style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', color: '#6B6473', fontWeight: 600, fontSize: '13.5px', padding: '12px', marginTop: '4px' }}
          >
            Rechazar
          </button>
        </Modal>
      )}

      {receipt && <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />}
    </div>
  );
}
