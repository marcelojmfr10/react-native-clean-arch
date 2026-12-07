import type { Purchase } from '@/purchases/domain/entities/purchase.entity';
import {
  formatPrice,
  getStoreName,
} from '@/purchases/presentation/formatters/purchase.formatter';
import type { IsoDate } from '@/shared/domain/value-objects/iso-date.value-object';
import { formatDate } from '@/shared/presentation/formatters/date.formatter';

export function getClaimFileName({ product }: Purchase): string {
  return `garantia-${product.id.slice(0, 8)}.pdf`;
}

// Datos del reclamo, iguales en la vista previa y en el PDF.
export function getClaimRows(purchase: Purchase, statusLabel: string): [string, string][] {
  const { product, warranties, currentWarranty } = purchase;

  return [
    ['Producto', product.name],
    ['Tienda', getStoreName(purchase)],
    ['Fecha compra', formatDate(product.purchaseDate)],
    ['Precio', formatPrice(purchase)],
    ['Garantía hasta', `${formatDate(currentWarranty.endDate)} (${statusLabel})`],
    ['Cobertura', warranties.map(({ durationMonths }) => `${durationMonths}m`).join(' + ')],
  ];
}

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);

export function formatClaimDocument({
  purchase,
  statusLabel,
  today,
  receiptDataUrl,
}: {
  purchase: Purchase;
  statusLabel: string;
  today: IsoDate;
  receiptDataUrl?: string;
}): string {
  const rows = getClaimRows(purchase, statusLabel)
    .map(([label, value]) => `<tr><th>${label}</th><td>${escapeHtml(value)}</td></tr>`)
    .join('');
  const receipt = receiptDataUrl
    ? `<section><p>Anexo: recibo de compra</p><img src="${escapeHtml(receiptDataUrl)}"></section>`
    : '';

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>Solicitud de garantía</title>
<style>
  @page { margin: 48px; }
  body { margin: 0; color: #1B1A17; font-family: Helvetica, Arial, sans-serif; }
  header { display: flex; justify-content: space-between; align-items: baseline;
    border-bottom: 2px solid #1B1A17; padding-bottom: 12px; }
  h1 { margin: 0; font-size: 24px; }
  time, table, p { font-family: Menlo, Courier, monospace; font-size: 13px; }
  table { margin: 20px 0; border-spacing: 0 8px; }
  th { padding-right: 24px; text-align: left; font-weight: 400; color: #6E6A60;
    white-space: nowrap; vertical-align: top; }
  section { border-top: 1px solid #EEE; }
  p { color: #6E6A60; }
  img { max-width: 100%; max-height: 620px; }
</style>
</head>
<body>
<header><h1>Solicitud de garantía</h1><time>${formatDate(today)}</time></header>
<table>${rows}</table>
${receipt}
</body>
</html>`;
}
