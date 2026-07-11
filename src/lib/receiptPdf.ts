import { jsPDF } from 'jspdf';
import type { ReceiptData } from '../context/BankContext';
import { fmt, fmtDateTime } from './format';

/** Generates and downloads a beautifully styled PDF receipt for the operation. */
export function downloadReceiptPdf(r: ReceiptData) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // Base background color
  doc.setFillColor(244, 246, 249); // var(--bg) -> #f4f6f9
  doc.rect(0, 0, 210, 297, 'F');

  // Top header banner
  doc.setFillColor(26, 32, 44); // var(--ink) -> #1a202c
  doc.rect(0, 0, 210, 48, 'F');

  // Draw Brand Logo (elegant concentric circles in crimson red)
  doc.setFillColor(227, 6, 19); // var(--coral) -> #e30613
  doc.circle(28, 24, 7, 'F');
  doc.setFillColor(255, 255, 255);
  doc.circle(28, 24, 3, 'F');

  // Brand Name
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('KUARA', 40, 21);

  // Sub-brand / Fusion tagline
  doc.setTextColor(227, 6, 19);
  doc.setFontSize(9);
  doc.text('FUSIÓN SUDAMERIS', 40, 26);

  // Subheader
  doc.setTextColor(160, 174, 192); // #a0aec0
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text('Comprobante Oficial de Operación Digital autorizada', 40, 31);
  doc.text('Kuara S.A.E.C.A. — Todo un banco fusionado', 40, 36);

  // Status Check Mark
  doc.setFillColor(16, 185, 129); // var(--green) -> #10b981
  doc.circle(105, 68, 9, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('v', 105, 71, { align: 'center' });

  // Operation Type Label
  doc.setTextColor(113, 128, 150); // var(--muted) -> #718096
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text(r.tipo.toUpperCase(), 105, 86, { align: 'center' });

  // Amount
  doc.setTextColor(26, 32, 44); // #1a202c
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  doc.text(fmt(r.monto, r.cur), 105, 98, { align: 'center' });

  // Details Container Box
  const contentWidth = 160;
  const startX = 25;
  const startY = 110;
  const rowHeight = 11;
  const boxHeight = r.detalle.length * rowHeight + 6;

  // Background box for details
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(226, 232, 240); // Solid slate border instead of alpha parameter
  doc.roundedRect(startX, startY, contentWidth, boxHeight, 3, 3, 'FD');

  // Details content
  let currentY = startY + 8;
  doc.setFontSize(10.5);

  r.detalle.forEach(([label, value], idx) => {
    // Label (left)
    doc.setTextColor(113, 128, 150); // #718096
    doc.setFont('helvetica', 'normal');
    doc.text(label, startX + 6, currentY);

    // Value (right)
    doc.setTextColor(26, 32, 44); // #1a202c
    doc.setFont('helvetica', 'bold');
    doc.text(value, startX + contentWidth - 6, currentY, { align: 'right' });

    // Inner line separator (except for last row)
    if (idx < r.detalle.length - 1) {
      doc.setDrawColor(241, 245, 249); // Solid light separator
      doc.line(startX + 6, currentY + 3.5, startX + contentWidth - 6, currentY + 3.5);
    }
    
    currentY += rowHeight;
  });

  // Metadata Footer for details
  const metaY = startY + boxHeight + 12;
  doc.setTextColor(160, 174, 192); // #a0aec0
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(`NRO DE CONTROL: ${r.nro}`, startX, metaY);
  doc.text(`FECHA DE EMISIÓN: ${fmtDateTime(r.ts)}`, startX + contentWidth, metaY, { align: 'right' });

  // Decorative security watermarks/stamps
  const sealY = metaY + 16;
  doc.setDrawColor(16, 185, 129); // Solid green border
  doc.setLineWidth(0.3);
  doc.roundedRect(startX, sealY, 45, 14, 1, 1, 'D');
  doc.setTextColor(16, 185, 129);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('FIRMA DIGITAL', startX + 22.5, sealY + 5, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text('TRANSACCIÓN VALIDADA', startX + 22.5, sealY + 10, { align: 'center' });

  doc.setDrawColor(227, 6, 19); // Solid crimson border
  doc.roundedRect(startX + contentWidth - 45, sealY, 45, 14, 1, 1, 'D');
  doc.setTextColor(227, 6, 19);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('TOKEN SEGURO', startX + contentWidth - 22.5, sealY + 5, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text('AUTORIZACIÓN ONLINE', startX + contentWidth - 22.5, sealY + 10, { align: 'center' });

  // Regulatory Footer Disclaimer
  const disclaimerY = sealY + 30;
  doc.setDrawColor(226, 232, 240); // Solid slate divider
  doc.line(startX, disclaimerY - 4, startX + contentWidth, disclaimerY - 4);
  doc.setTextColor(160, 174, 192); // #a0aec0
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text('Kuara S.A.E.C.A. — Entidad Bancaria autorizada y regulada por el Banco Central del Paraguay (BCP).', 105, disclaimerY, { align: 'center' });
  doc.text('Los depósitos en esta entidad están garantizados por el Fondo de Garantía de Depósitos (FGD) en los términos establecidos por la ley.', 105, disclaimerY + 3.5, { align: 'center' });
  doc.text('Este documento constituye una copia fiel digital y comprobante oficial de la operación de la banca de fusión.', 105, disclaimerY + 7, { align: 'center' });

  // Save & Trigger download
  doc.save(`comprobante-kuara-fusion-${r.nro}.pdf`);
}
