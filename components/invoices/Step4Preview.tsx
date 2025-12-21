// src/components/invoices/Step4Preview.tsx
"use client";

import type { InvoiceItem, InvoiceState, InvoiceTax } from "@/lib/types";
import { formatCurrencyIDR } from "@/lib/format";
import { useBusinessContext } from "@/context/BusinessContext";

type Props = { invoice: InvoiceState };

export function Step4Preview({ invoice }: Props) {
  // read live business details from context to avoid stale snapshot
  const { currentBusiness} = useBusinessContext();
  const business = currentBusiness ?? invoice.business ?? null;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center ">
        <div>
          <h2 className="font-semibold text-lg">Preview Invoice</h2>
        </div>

        <div className="text-xs text-gray-600 text-right">
          <p className="font-semibold mb-1">Invoice Summary</p>
          <p>
            Status: <span className="font-medium uppercase text-xs">{invoice.status}</span>
          </p>
          <p>
            Total: <span className="font-semibold">{formatCurrencyIDR(invoice.total)}</span>
          </p>
        </div>
      </div>

      <div className="border rounded-xl p-6 bg-white text-sm shadow-sm">
        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <p className="text-xs tracking-[0.2em] text-gray-500">INVOICE</p>
            <p className="text-xl font-semibold">{invoice.invoiceNumber || "-"}</p>
            <div className="mt-3 space-y-1 text-xs text-gray-600">
              <p>Issue Date: <span className="font-medium">{invoice.issueDate}</span></p>
              <p>Due Date: <span className="font-medium">{invoice.dueDate}</span></p>
            </div>
          </div>

          <div className="text-right">
            <p className="text-sm font-semibold">{business?.name ?? "-"}</p>
            {business?.address && <p className="text-xs text-gray-600">{business.address}</p>}
            {business?.email && <p className="text-xs text-gray-600">{business.email}</p>}
            {business?.phone && <p className="text-xs text-gray-600">{business.phone}</p>}
          </div>
        </div>

        {/* Bill to / Customer */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div>
            <p className="text-xs text-gray-500 mb-1">Bill to</p>
            <p className="text-sm font-semibold">{invoice.customer?.name ?? "-"}</p>
            {invoice.customer?.address && <p className="text-xs text-gray-600">{invoice.customer.address}</p>}
            {invoice.customer?.email && <p className="text-xs text-gray-600">{invoice.customer.email}</p>}
            {invoice.customer?.phone && <p className="text-xs text-gray-600">{invoice.customer.phone}</p>}
          </div>
        </div>

        {/* Items table */}
        <div className="overflow-x-auto mb-6">
          <table className="min-w-full text-xs border rounded-lg overflow-hidden">
            <thead className="bg-gray-50">
              <tr>
                <th className="border px-2 py-2 text-left">Description</th>
                <th className="border px-2 py-2 text-right">Qty</th>
                <th className="border px-2 py-2 text-right">Price</th>
                <th className="border px-2 py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item: InvoiceItem) => (
                <tr key={item.id}>
                  <td className="border px-2 py-1 align-top">{item.description || "-"}</td>
                  <td className="border px-2 py-1 text-right align-top">{item.quantity}</td>
                  <td className="border px-2 py-1 text-right align-top">{formatCurrencyIDR(item.unitPrice)}</td>
                  <td className="border px-2 py-1 text-right align-top">{formatCurrencyIDR(item.lineTotal)}</td>
                </tr>
              ))}
              {invoice.items.length === 0 && (
                <tr>
                  <td className="border px-2 py-4 text-center text-gray-500" colSpan={4}>No Item</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Summary */}
        <div className="flex flex-col items-end gap-1 text-xs text-gray-700 mb-4">
          <div className="flex justify-between w-full max-w-xs"><span>Sub-Total</span><span>{formatCurrencyIDR(invoice.subtotal)}</span></div>
          <div className="flex justify-between w-full max-w-xs"><span>Total Discount</span><span>{formatCurrencyIDR(invoice.totalDiscount)}</span></div>

          {invoice.taxes.map((tax: InvoiceTax) => (
            <div key={tax.id} className="flex justify-between w-full max-w-xs">
              <span>{tax.label || "Tax"}</span>
              <span>{formatCurrencyIDR(tax.amount)}</span>
            </div>
          ))}

          <div className="flex justify-between w-full max-w-xs font-semibold border-t mt-1 pt-2"><span>Total</span><span>{formatCurrencyIDR(invoice.total)}</span></div>
        </div>

        {/* Payment info */}
        {business?.bankName && business?.bankAccountNumber && (
          <div className="mt-4 text-xs text-gray-600">
            <p className="font-semibold mb-1">Payment Detail:</p>
            <p>{business.bankName}</p>
            <p>{business.bankAccountNumber} a.n {business.bankAccountName}</p>
          </div>
        )}

        {invoice.notes && (
          <div className="mt-2 text-xs text-gray-600">
            <p className="font-semibold mb-1">Note</p>
            <p>{invoice.notes}</p>
          </div>
        )}

        <p className="mt-6 text-[11px] text-gray-400">This invoice was created with Invify.</p>
      </div>
    </div>
  );
}