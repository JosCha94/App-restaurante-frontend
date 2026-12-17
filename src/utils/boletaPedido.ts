/**
 * Genera una boleta imprimible del pedido (guardar como PDF desde el diálogo de impresión).
 */
import type { PedidoAdminApi } from '../types/admin'
import { formatoSoles } from './pedidosAdmin'

function escaparHtml(texto: string): string {
  return texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function construirHtmlBoleta(pedido: PedidoAdminApi): string {
  const items = pedido.rondas.flatMap((ronda) => ronda.items)

  const filasItems =
    items.length > 0
      ? items
          .map(
            (item) => `<tr>
        <td>${escaparHtml(item.nombrePlatoSnapshot)}</td>
        <td style="text-align:center">${item.cantidad}</td>
        <td style="text-align:right">${formatoSoles(item.precioUnitarioSnapshot)}</td>
        <td style="text-align:right">${formatoSoles(item.subtotalSoles)}</td>
      </tr>`,
          )
          .join('')
      : `<tr><td colspan="4" style="text-align:center;color:#666">Sin ítems registrados</td></tr>`

  const fecha = new Date(pedido.creadoEn).toLocaleString('es-PE', {
    dateStyle: 'short',
    timeStyle: 'short',
  })
  const sede = pedido.local?.nombre ?? '—'
  const camarero = pedido.camarero
    ? `${pedido.camarero.nombres} ${pedido.camarero.apellidos}`
    : '—'
  const notas = pedido.notasCocina?.trim()
    ? `<div><strong>Notas:</strong> ${escaparHtml(pedido.notasCocina.trim())}</div>`
    : ''

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>Boleta ${escaparHtml(pedido.codigoPedido)}</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 520px; margin: 24px auto; color: #2c1810; }
    h1 { font-size: 1.25rem; margin: 0 0 4px; }
    .sub { color: #666; font-size: 0.85rem; margin-bottom: 20px; }
    table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
    th, td { padding: 6px 4px; border-bottom: 1px solid #ddd; }
    th { text-align: left; font-size: 0.75rem; text-transform: uppercase; color: #555; }
    .total { margin-top: 16px; font-size: 1.1rem; font-weight: bold; text-align: right; }
    .meta { font-size: 0.85rem; line-height: 1.5; margin-bottom: 16px; }
    .acciones { margin-top: 20px; text-align: center; }
  </style>
</head>
<body>
  <h1>Sabor del Valle</h1>
  <p class="sub">Comprobante de pedido · ${escaparHtml(pedido.modalidad === 'local' ? 'Salón' : 'Delivery')}</p>
  <div class="meta">
    <div><strong>Pedido:</strong> ${escaparHtml(pedido.codigoPedido)} (#${pedido.id})</div>
    <div><strong>Fecha:</strong> ${escaparHtml(fecha)}</div>
    <div><strong>Cliente:</strong> ${escaparHtml(pedido.clienteNombre)}</div>
    <div><strong>Documento:</strong> ${escaparHtml(pedido.clienteNumDoc)}</div>
    <div><strong>Sede:</strong> ${escaparHtml(sede)}</div>
    <div><strong>Atendió:</strong> ${escaparHtml(camarero)}</div>
    ${notas}
  </div>
  <table>
    <thead>
      <tr>
        <th>Ítem</th>
        <th style="text-align:center">Cant.</th>
        <th style="text-align:right">P. unit.</th>
        <th style="text-align:right">Subtotal</th>
      </tr>
    </thead>
    <tbody>${filasItems}</tbody>
  </table>
  <p class="total">Total: ${formatoSoles(pedido.totalSoles)}</p>
  <p class="sub" style="margin-top:24px">Gracias por su preferencia.</p>
  <div class="acciones no-print">
    <button type="button" onclick="window.print()">Imprimir / Guardar PDF</button>
  </div>
  <style>@media print { .no-print { display: none; } }</style>
</body>
</html>`
}

/**
 * Abre la boleta en una pestaña nueva y sugiere impresión o guardado como PDF.
 */
export function generarBoletaPdf(pedido: PedidoAdminApi): void {
  const html = construirHtmlBoleta(pedido)
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
  const url = URL.createObjectURL(blob)

  const ventana = window.open(url, '_blank')
  if (!ventana) {
    URL.revokeObjectURL(url)
    window.alert(
      'Permita ventanas emergentes para ver la boleta. Luego use Imprimir y elija «Guardar como PDF».',
    )
    return
  }

  window.setTimeout(() => {
    if (ventana && !ventana.closed) {
      ventana.focus()
      ventana.print()
    }
  }, 400)

  window.setTimeout(() => URL.revokeObjectURL(url), 120_000)
}