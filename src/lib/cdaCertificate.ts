import { jsPDF } from 'jspdf';
import type { PlazoFijo } from '../context/BankContext';
import { fmt, fmtDate } from './format';
import { interesPlazoFijo } from './finance';

const INK: [number, number, number] = [23, 18, 31];
const CORAL: [number, number, number] = [255, 90, 54];
const CREAM: [number, number, number] = [253, 246, 241];
const MUTED: [number, number, number] = [107, 100, 115];
const BORDER: [number, number, number] = [231, 224, 219];

/** Genera un Certificado de Depósito de Ahorro (CDA) para un plazo fijo, con la misma identidad visual que los comprobantes. */
export function downloadCdaCertificate(p: PlazoFijo, titular: string, docNumber: string) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const interes = interesPlazoFijo(p.monto, p.tna, p.dias);

  doc.setFillColor(...CREAM);
  doc.rect(0, 0, 210, 297, 'F');

  doc.setFillColor(...INK);
  doc.rect(0, 0, 210, 42, 'F');
  doc.setFillColor(...CORAL);
  doc.roundedRect(22, 13, 14, 14, 4, 4, 'F');
  doc.setFillColor(255, 255, 255);
  doc.circle(29, 20, 3, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('Kuara', 42, 22);
  doc.setTextColor(200, 195, 205);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Certificado de Depósito de Ahorro (CDA)', 42, 29);

  doc.setTextColor(...INK);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('CERTIFICADO DE DEPÓSITO A PLAZO FIJO', 105, 58, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...MUTED);
  doc.text(`N.º de certificado: CDA-${p.id.slice(0, 8).toUpperCase()}`, 105, 65, { align: 'center' });

  const rows: [string, string][] = [
    ['Titular', titular],
    ['Documento', docNumber],
    ['Capital depositado', fmt(p.monto, 'Gs')],
    ['Plazo', `${p.dias} días`],
    ['Tasa Nominal Anual (TNA)', `${p.tna.toLocaleString('es-PY')}%`],
    ['Fecha de constitución', fmtDate(p.inicio)],
    ['Fecha de vencimiento', fmtDate(p.vence)],
    ['Interés estimado al vencimiento', fmt(interes, 'Gs')],
    ['Monto total a cobrar al vencimiento', fmt(p.monto + interes, 'Gs')],
    ['Estado', p.estado],
  ];

  const startX = 25;
  const startY = 78;
  const rowHeight = 12;
  const contentWidth = 160;

  doc.setDrawColor(...BORDER);
  doc.setLineWidth(0.3);
  doc.roundedRect(startX, startY, contentWidth, rows.length * rowHeight + 8, 3, 3, 'D');

  let y = startY + 10;
  rows.forEach(([label, value], idx) => {
    doc.setTextColor(...MUTED);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(label, startX + 7, y);
    doc.setTextColor(...INK);
    doc.setFont('helvetica', 'bold');
    doc.text(value, startX + contentWidth - 7, y, { align: 'right' });
    if (idx < rows.length - 1) {
      doc.setDrawColor(...BORDER);
      doc.line(startX + 7, y + 3.5, startX + contentWidth - 7, y + 3.5);
    }
    y += rowHeight;
  });

  const footerY = y + 16;
  doc.setDrawColor(...BORDER);
  doc.line(startX, footerY - 6, startX + contentWidth, footerY - 6);
  doc.setTextColor(...MUTED);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text('Este certificado es una representación digital del depósito a plazo constituido en Kuara S.A.E.C.A.', 105, footerY, { align: 'center' });
  doc.text('Los depósitos en esta entidad están garantizados por el Fondo de Garantía de Depósitos (FGD).', 105, footerY + 4, { align: 'center' });
  doc.text(`Emitido el ${fmtDate(Date.now())}.`, 105, footerY + 8, { align: 'center' });

  doc.save(`cda-kuara-${p.id.slice(0, 8)}.pdf`);
}
