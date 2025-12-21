// src/lib/pdf.ts
import { PDFDocument, StandardFonts } from "pdf-lib";

export async function buildInvoicePdfBytes(invoiceRow: any): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595, 842]);
  const { width } = page.getSize();

  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const margin = 40;
  let y = 800;

  page.drawText("INVOICE", { x: margin, y, font: fontBold, size: 18 });
  page.drawText(invoiceRow.invoice_number ?? "-", { x: margin, y: y - 24, font: fontBold, size: 14 });

  page.drawText(`Issue Date: ${invoiceRow.issue_date ?? "-"}`, { x: margin, y: y - 54, font, size: 10 });
  page.drawText(`Due Date: ${invoiceRow.due_date ?? "-"}`, { x: margin, y: y - 70, font, size: 10 });

  const rightX = width - margin - 220;
  page.drawText(invoiceRow.business?.name ?? (invoiceRow.business_name ?? "-"), { x: rightX, y, font: fontBold, size: 12 });
  if (invoiceRow.business?.address) page.drawText(invoiceRow.business.address, { x: rightX, y: y - 18, font, size: 10 });
  if (invoiceRow.business?.email) page.drawText(invoiceRow.business.email, { x: rightX, y: y - 32, font, size: 10 });
  if (invoiceRow.business?.phone) page.drawText(invoiceRow.business.phone, { x: rightX, y: y - 46, font, size: 10 });

  y -= 120;
  page.drawText("Bill to", { x: margin, y, font: fontBold, size: 10 });
  const custY = y - 18;
  page.drawText(invoiceRow.customers?.name ?? "-", { x: margin, y: custY, font: fontBold, size: 11 });
  if (invoiceRow.customers?.address) page.drawText(invoiceRow.customers.address, { x: margin, y: custY - 14, font, size: 10 });
  if (invoiceRow.customers?.email) page.drawText(invoiceRow.customers.email, { x: margin, y: custY - 28, font, size: 10 });
  if (invoiceRow.customers?.phone) page.drawText(invoiceRow.customers.phone, { x: margin, y: custY - 42, font, size: 10 });

  let tableTop = custY - 72;
  page.drawText("Description", { x: margin + 2, y: tableTop, font: fontBold, size: 10 });
  page.drawText("Qty", { x: margin + 300, y: tableTop, font: fontBold, size: 10 });
  page.drawText("Price", { x: margin + 350, y: tableTop, font: fontBold, size: 10 });
  page.drawText("Total", { x: margin + 460, y: tableTop, font: fontBold, size: 10 });

  const items = invoiceRow.invoice_items ?? [];
  let cursorY = tableTop - 18;
  for (const it of items) {
    page.drawText(it.description || "-", { x: margin + 2, y: cursorY, font, size: 10 });
    page.drawText(String(it.quantity ?? 0), { x: margin + 300, y: cursorY, font, size: 10 });
    page.drawText(Number(it.unit_price ?? 0).toLocaleString("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 2 }), { x: margin + 350, y: cursorY, font, size: 10 });
    page.drawText(Number(it.line_total ?? 0).toLocaleString("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 2 }), { x: margin + 460, y: cursorY, font, size: 10 });
    cursorY -= 18;
    if (cursorY < 120) {
      const p2 = pdfDoc.addPage([595, 842]);
      cursorY = 800;
    }
  }

  const summaryX = width - margin - 200;
  let summaryY = 180;
  page.drawText(`Sub-Total: ${Number(invoiceRow.subtotal ?? 0).toLocaleString("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 2 })}`, { x: summaryX, y: summaryY, font, size: 10 });
  summaryY -= 16;
  page.drawText(`Total Discount: ${Number(invoiceRow.total_discount ?? 0).toLocaleString("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 2 })}`, { x: summaryX, y: summaryY, font, size: 10 });
  summaryY -= 16;

  if (Array.isArray(invoiceRow.taxes) && invoiceRow.taxes.length > 0) {
    for (const t of invoiceRow.taxes) {
      page.drawText(`${t.label ?? "Tax"}: ${Number(t.amount ?? 0).toLocaleString("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 2 })}`, { x: summaryX, y: summaryY, font, size: 10 });
      summaryY -= 14;
    }
  }
  page.drawText(`Total: ${Number(invoiceRow.total ?? 0).toLocaleString("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 2 })}`, { x: summaryX, y: summaryY - 6, font: fontBold, size: 12 });

  const paymentY = 120;
  page.drawText("Payment Detail:", { x: margin, y: paymentY, font: fontBold, size: 10 });
  if (invoiceRow.business?.bank_name) page.drawText(invoiceRow.business.bank_name, { x: margin, y: paymentY - 14, font, size: 10 });
  if (invoiceRow.business?.bank_account_number) page.drawText(`${invoiceRow.business.bank_account_number} a.n ${invoiceRow.business.bank_account_name ?? ""}`, { x: margin, y: paymentY - 28, font, size: 10 });

  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}