import { jsPDF } from 'jspdf';
import type { ReceiptData } from '../context/BankContext';
import { fmt, fmtDateTime } from './format';

const INK: [number, number, number] = [23, 18, 31]; // #17121F
const CORAL: [number, number, number] = [255, 90, 54]; // #FF5A36
const CREAM: [number, number, number] = [253, 246, 241]; // #FDF6F1
const MUTED: [number, number, number] = [107, 100, 115]; // #6B6473
const MUTED_LIGHT: [number, number, number] = [154, 147, 159]; // #9a939f
const GREEN: [number, number, number] = [16, 185, 129]; // #10b981
const BORDER: [number, number, number] = [231, 224, 219];

/** Generates and downloads a Kuara-branded PDF receipt for the operation. */
export function downloadReceiptPdf(r: ReceiptData) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  doc.setFillColor(...CREAM);
  doc.rect(0, 0, 210, 297, 'F');

  // Header
  doc.setFillColor(...INK);
  doc.rect(0, 0, 210, 40, 'F');

  // Logomark: rounded square + white dot, same mark used in the app header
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
  doc.text('Comprobante de operación digital', 42, 29);

  // Status check
  const checkY = 58;
  doc.setFillColor(...GREEN);
  doc.circle(105, checkY, 8, 'F');
  doc.setDrawColor(255, 255, 255);
  doc.setLineWidth(1.3);
  doc.lines(
    [
      [2.2, 2.2],
      [4.8, -4.8],
    ],
    105 - 4, checkY + 0.3,
  );

  doc.setTextColor(...MUTED);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.text(r.tipo.toUpperCase(), 105, 74, { align: 'center' });

  doc.setTextColor(...INK);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(27);
  doc.text(fmt(r.monto, r.cur), 105, 86, { align: 'center' });

  // Details box
  const contentWidth = 160;
  const startX = 25;
  const startY = 98;
  const rowHeight = 10.5;
  const boxHeight = r.detalle.length * rowHeight + 8;

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(...BORDER);
  doc.setLineWidth(0.3);
  doc.roundedRect(startX, startY, contentWidth, boxHeight, 3, 3, 'FD');

  let currentY = startY + 9;
  doc.setFontSize(10);
  r.detalle.forEach(([label, value], idx) => {
    doc.setTextColor(...MUTED);
    doc.setFont('helvetica', 'normal');
    doc.text(label, startX + 7, currentY);

    doc.setTextColor(...INK);
    doc.setFont('helvetica', 'bold');
    doc.text(value, startX + contentWidth - 7, currentY, { align: 'right' });

    if (idx < r.detalle.length - 1) {
      doc.setDrawColor(...BORDER);
      doc.line(startX + 7, currentY + 3.2, startX + contentWidth - 7, currentY + 3.2);
    }
    currentY += rowHeight;
  });

  // Control metadata
  const metaY = startY + boxHeight + 11;
  doc.setTextColor(...MUTED_LIGHT);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`Nro. de control: ${r.nro}`, startX, metaY);
  doc.text(`Emitido: ${fmtDateTime(r.ts)}`, startX + contentWidth, metaY, { align: 'right' });

  // Two small trust badges, brand-consistent instead of clashing red/green
  const sealY = metaY + 10;
  const badgeW = (contentWidth - 8) / 2;

  doc.setDrawColor(...GREEN);
  doc.setLineWidth(0.4);
  doc.roundedRect(startX, sealY, badgeW, 13, 2, 2, 'D');
  doc.setTextColor(...GREEN);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('FIRMA DIGITAL VALIDADA', startX + badgeW / 2, sealY + 8, { align: 'center' });

  doc.setDrawColor(...CORAL);
  doc.roundedRect(startX + badgeW + 8, sealY, badgeW, 13, 2, 2, 'D');
  doc.setTextColor(...CORAL);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('AUTORIZADO CON TOKEN', startX + badgeW + 8 + badgeW / 2, sealY + 8, { align: 'center' });

  // Regulatory footer
  const disclaimerY = sealY + 26;
  doc.setDrawColor(...BORDER);
  doc.line(startX, disclaimerY - 5, startX + contentWidth, disclaimerY - 5);
  doc.setTextColor(...MUTED_LIGHT);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text('Kuara S.A.E.C.A. — Entidad bancaria autorizada y regulada por el Banco Central del Paraguay (BCP).', 105, disclaimerY, { align: 'center' });
  doc.text('Los depósitos en esta entidad están garantizados por el Fondo de Garantía de Depósitos (FGD).', 105, disclaimerY + 4, { align: 'center' });

  doc.save(`comprobante-kuara-${r.nro}.pdf`);
}
