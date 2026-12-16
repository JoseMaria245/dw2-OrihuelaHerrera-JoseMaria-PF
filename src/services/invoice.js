import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'

// Paleta coherente con el sitio (tokens de global.css).
const ORANGE = [240, 90, 43] // #f05a2b
const ESPRESSO = [74, 46, 36] // #4a2e24
const MUTED = [146, 121, 105] // #927969
const PAPER = [246, 240, 231] // #f6f0e7

const money = (v) => `Bs ${Number(v).toFixed(2)}`

/**
 * Genera y descarga la factura del pedido en PDF.
 * @param {object} inv - { orderNumber, date, customer, location, paymentMethodLabel, items, subtotal, shipping, total }
 */
export function downloadInvoicePdf(inv) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const pageW = doc.internal.pageSize.getWidth()
  const M = 48
  let y = 56

  // ── Encabezado ────────────────────────────────────────────────
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(22)
  doc.setTextColor(...ESPRESSO)
  doc.text('Casa Nativa', M, y)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.5)
  doc.setTextColor(...MUTED)
  doc.text('DISENO ARTESANAL BOLIVIANO', M, y + 13)

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(17)
  doc.setTextColor(...ORANGE)
  doc.text('FACTURA', pageW - M, y, { align: 'right' })

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(...MUTED)
  const dateStr = new Date(inv.date).toLocaleDateString('es-BO', {
    day: '2-digit', month: 'long', year: 'numeric'
  })
  doc.text(`N.º ${inv.orderNumber}`, pageW - M, y + 14, { align: 'right' })
  doc.text(dateStr, pageW - M, y + 26, { align: 'right' })

  y += 44
  doc.setDrawColor(...ORANGE)
  doc.setLineWidth(1.4)
  doc.line(M, y, pageW - M, y)
  y += 24

  // ── Datos del cliente y entrega ───────────────────────────────
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.setTextColor(...ESPRESSO)
  doc.text('Datos del cliente y entrega', M, y)

  const c = inv.customer || {}
  const info = [
    ['Nombre', c.name || '—'],
    ['Correo', c.email || '—'],
    ['Teléfono', c.phone || '—'],
    ['Dirección', c.address || '—'],
    ['Ciudad', c.city || '—'],
    ['Ubicación (lat, lng)', inv.location
      ? `${Number(inv.location.lat).toFixed(5)}, ${Number(inv.location.lng).toFixed(5)}`
      : '—'],
    ['Método de pago', inv.paymentMethodLabel || '—']
  ]

  autoTable(doc, {
    startY: y + 8,
    theme: 'plain',
    margin: { left: M, right: M },
    body: info,
    styles: { fontSize: 9.5, cellPadding: 2.5, textColor: ESPRESSO },
    columnStyles: {
      0: { fontStyle: 'bold', textColor: MUTED, cellWidth: 130 },
      1: { textColor: ESPRESSO }
    }
  })
  y = doc.lastAutoTable.finalY + 20

  // ──Detalle del pedido ─────────────────────────────────────────
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.setTextColor(...ESPRESSO)
  doc.text('Detalle del pedido', M, y)

  autoTable(doc, {
    startY: y + 8,
    head: [['Producto', 'Categoría', 'Cant.', 'Precio unit.', 'Subtotal']],
    body: (inv.items || []).map((it) => [
      it.name,
      it.category,
      String(it.quantity),
      money(it.price),
      money(it.price * it.quantity)
    ]),
    margin: { left: M, right: M },
    styles: { fontSize: 9, cellPadding: 5, textColor: ESPRESSO },
    headStyles: { fillColor: ORANGE, textColor: 255, fontStyle: 'bold', fontSize: 8.5 },
    alternateRowStyles: { fillColor: PAPER },
    columnStyles: {
      2: { halign: 'center', cellWidth: 40 },
      3: { halign: 'right', cellWidth: 72 },
      4: { halign: 'right', cellWidth: 72 }
    }
  })
  y = doc.lastAutoTable.finalY + 18

  // ── Totales (alineados a la derecha) ──────────────────────────
  const labelX = pageW - M - 170
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9.5)
  doc.setTextColor(...ESPRESSO)
  doc.text('Subtotal', labelX, y)
  doc.text(money(inv.subtotal), pageW - M, y, { align: 'right' })
  y += 16
  doc.text('Envío', labelX, y)
  doc.text(inv.shipping === 0 ? 'Gratis' : money(inv.shipping), pageW - M, y, { align: 'right' })
  y += 10
  doc.setDrawColor(205, 185, 165)
  doc.setLineWidth(0.6)
  doc.line(labelX, y, pageW - M, y)
  y += 16
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.setTextColor(...ORANGE)
  doc.text('TOTAL', labelX, y)
  doc.text(money(inv.total), pageW - M, y, { align: 'right' })
  y += 30

  // ── Pie ───────────────────────────────────────────────────────
  doc.setDrawColor(205, 185, 165)
  doc.setLineWidth(0.6)
  doc.line(M, y, pageW - M, y)
  y += 14
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(...MUTED)
  doc.text(
    'Demostración — no se realizó ningún cobro real. Gracias por apoyar el diseño artesanal boliviano.',
    M, y, { maxWidth: pageW - 2 * M }
  )

  doc.save(`factura-${inv.orderNumber}.pdf`)
}