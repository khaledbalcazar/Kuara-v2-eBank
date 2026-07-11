import type { ReceiptData } from '../context/BankContext';
import { fmt, fmtDateTime } from './format';

/** Draws the receipt on a canvas and triggers a PNG download. */
export function downloadReceiptPng(r: ReceiptData) {
  const W = 680;
  const headerH = 140;
  const rowH = 54;
  const bodyTop = headerH + 190;
  const H = bodyTop + r.detalle.length * rowH + 150;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // fondo
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  // header
  ctx.fillStyle = '#17121F';
  ctx.fillRect(0, 0, W, headerH);
  ctx.fillStyle = '#FF5A36';
  ctx.beginPath();
  ctx.arc(64, headerH / 2, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(64, headerH / 2, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 30px sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('Kuara', 100, headerH / 2 - 12);
  ctx.font = '500 15px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,.6)';
  ctx.fillText('Comprobante de operación', 100, headerH / 2 + 18);

  // check + tipo + monto
  ctx.fillStyle = '#159A6B';
  ctx.beginPath();
  ctx.arc(W / 2, headerH + 52, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✓', W / 2, headerH + 54);
  ctx.fillStyle = '#6B6473';
  ctx.font = '600 16px sans-serif';
  ctx.fillText(r.tipo, W / 2, headerH + 104);
  ctx.fillStyle = '#17121F';
  ctx.font = '800 40px sans-serif';
  ctx.fillText(fmt(r.monto, r.cur), W / 2, headerH + 148);

  // filas de detalle
  ctx.textAlign = 'left';
  r.detalle.forEach(([label, value], i) => {
    const y = bodyTop + i * rowH + rowH / 2;
    ctx.strokeStyle = 'rgba(23,18,31,.08)';
    ctx.beginPath();
    ctx.moveTo(48, bodyTop + i * rowH);
    ctx.lineTo(W - 48, bodyTop + i * rowH);
    ctx.stroke();
    ctx.fillStyle = '#6B6473';
    ctx.font = '500 15px sans-serif';
    ctx.fillText(label, 48, y);
    ctx.fillStyle = '#17121F';
    ctx.font = '700 15px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(value, W - 48, y);
    ctx.textAlign = 'left';
  });

  // pie
  const footY = bodyTop + r.detalle.length * rowH;
  ctx.strokeStyle = 'rgba(23,18,31,.08)';
  ctx.beginPath();
  ctx.moveTo(48, footY);
  ctx.lineTo(W - 48, footY);
  ctx.stroke();
  ctx.fillStyle = '#17121F';
  ctx.font = '700 15px sans-serif';
  ctx.fillText(r.nro, 48, footY + 40);
  ctx.fillStyle = '#6B6473';
  ctx.font = '500 14px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(fmtDateTime(r.ts), W - 48, footY + 40);
  ctx.textAlign = 'center';
  ctx.font = '500 12px sans-serif';
  ctx.fillStyle = '#9a939f';
  ctx.fillText('Kuara S.A.E.C.A. — Entidad regulada por el Banco Central del Paraguay · Comprobante de demostración', W / 2, footY + 84);

  canvas.toBlob((blob) => {
    if (!blob) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'kuara-' + r.nro + '.png';
    a.click();
    URL.revokeObjectURL(a.href);
  });
}
