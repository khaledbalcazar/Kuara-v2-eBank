import Modal from './ui/Modal';
import type { ReceiptData } from '../context/BankContext';
import { fmt, fmtDateTime } from '../lib/format';
import { downloadReceiptPng } from '../lib/receiptPng';
import { downloadReceiptPdf } from '../lib/receiptPdf';
import { useToast } from '../context/ToastContext';

interface ReceiptModalProps {
  receipt: ReceiptData;
  onClose: () => void;
}

export default function ReceiptModal({ receipt, onClose }: ReceiptModalProps) {
  const { showToast } = useToast();

  return (
    <Modal onClose={onClose} width={440}>
      <div style={{ textAlign: 'center' }}>
        <div
          style={{
            width: '62px',
            height: '62px',
            borderRadius: '50%',
            background: '#159A6B',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '30px',
            margin: '0 auto 14px',
          }}
        >
          ✓
        </div>
        <div style={{ fontSize: '14px', fontWeight: 600, color: '#6B6473' }}>{receipt.tipo}</div>
        <div style={{ fontFamily: "'Sora'", fontSize: '36px', fontWeight: 800, margin: '4px 0 22px' }}>{fmt(receipt.monto, receipt.cur)}</div>
      </div>
      <div style={{ background: '#FDF6F1', borderRadius: '16px', padding: '6px 18px', marginBottom: '18px' }}>
        {receipt.detalle.map(([label, value], i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: '14px',
              padding: '12px 0',
              borderBottom: i < receipt.detalle.length - 1 ? '1px solid rgba(23,18,31,.07)' : 'none',
              fontSize: '13.5px',
            }}
          >
            <span style={{ color: '#6B6473', flex: 'none' }}>{label}</span>
            <span style={{ fontWeight: 700, textAlign: 'right' }}>{value}</span>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', color: '#9a939f', marginBottom: '20px' }}>
        <span style={{ fontWeight: 700, color: '#3a3342' }}>{receipt.nro}</span>
        <span>{fmtDateTime(receipt.ts)}</span>
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <button
          onClick={() => {
            downloadReceiptPdf(receipt);
            showToast('Comprobante PDF descargado');
          }}
          style={{ width: '100%', background: '#FF5A36', border: 'none', cursor: 'pointer', color: '#fff', fontWeight: 700, fontSize: '15px', padding: '14px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
        >
          📄 Descargar PDF
        </button>
        <button
          onClick={() => {
            downloadReceiptPng(receipt);
            showToast('Comprobante Imagen descargado');
          }}
          style={{ width: '100%', background: 'rgba(23, 18, 31, 0.05)', border: 'none', cursor: 'pointer', color: '#17121F', fontWeight: 700, fontSize: '14px', padding: '12px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
        >
          🖼 Descargar Imagen (PNG)
        </button>
      </div>
      <button
        onClick={onClose}
        style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', color: '#6B6473', fontWeight: 600, fontSize: '13.5px', padding: '12px', marginTop: '4px' }}
      >
        Cerrar
      </button>
    </Modal>
  );
}
