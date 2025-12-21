// src/components/invoices/Step3TaxesSummary.tsx
"use client";

import type { InvoiceState, InvoiceTax } from "@/lib/types";
import { formatCurrencyIDR } from "@/lib/format";

type Props = {
  invoice: InvoiceState;
  onTaxChange: (id: string, patch: Partial<InvoiceTax>) => void;
  onAddTax: (initial?: Partial<InvoiceTax>) => void;
  onRemoveTax: (id: string) => void;
};

export function Step3TaxesSummary({
  invoice,
  onTaxChange,
  onAddTax,
  onRemoveTax,
}: Props) {
  const handleAddPpn11 = () => {
    const alreadyHasPpn = invoice.taxes.some(
      (t) => t.rate === 11 && t.direction === "add",
    );
    if (alreadyHasPpn) return;

    onAddTax({
      label: "PPN 11%",
      rate: 11,
      direction: "add",
    });
  };

  const hasTotalError = invoice.total <= 0;

  return (
    <div className="space-y-4">
      <h2 className="font-semibold text-lg">Taxes and Summary</h2>

      {/* Section Pajak */}
      <div className="space-y-2">
        <div className="flex flex-wrap gap-2 justify-between items-center">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-medium">Pajak</h3>
            <span className="text-xs text-gray-500">
              You can add more than one tax.
            </span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleAddPpn11}
              className="px-3 py-1.5 rounded-lg border text-xs"
            >
              + PPN 11%
            </button>
            <button
              type="button"
              onClick={() => onAddTax()}
              className="px-3 py-1.5 rounded-lg border text-xs"
            >
              + Other taxes
            </button>
          </div>
        </div>

        {invoice.taxes.length === 0 && (
          <p className="text-xs text-gray-500">
            No taxes yet. Click <b>+ 11% VAT</b> or <b>+ Other taxes</b> to add more.
          </p>
        )}

        <div className="space-y-2">
          {invoice.taxes.map((tax: InvoiceTax) => (
            <div
              key={tax.id}
              className="flex flex-wrap gap-2 items-center border rounded-lg px-3 py-2"
            >
              <input
                type="text"
                className="flex-1 min-w-[120px] border rounded px-2 py-1 text-sm"
                placeholder="Label pajak (misal: PPN 11%)"
                value={tax.label}
                onChange={(e) =>
                  onTaxChange(tax.id, { label: e.target.value })
                }
              />

              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min={0}
                  className="w-20 border rounded px-2 py-1 text-sm text-right"
                  value={tax.rate}
                  onChange={(e) =>
                    onTaxChange(tax.id, {
                      rate: Number(e.target.value) || 0,
                    })
                  }
                />
                <span className="text-sm text-gray-600">%</span>
              </div>

              <select
                className="border rounded px-2 py-1 text-xs"
                value={tax.direction}
                onChange={(e) =>
                  onTaxChange(tax.id, {
                    direction: e.target.value as InvoiceTax["direction"],
                  })
                }
              >
                <option value="add">Added</option>
                <option value="subtract">Cut</option>
              </select>

              <div className="ml-auto text-sm text-gray-700">
                {formatCurrencyIDR(tax.amount)}
              </div>

              <button
                type="button"
                onClick={() => onRemoveTax(tax.id)}
                className="text-xs text-red-500 ml-2"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Ringkasan */}
      <div className="border-t pt-4 grid md:grid-cols-2 gap-4 text-sm">
        <div className="space-y-1 text-gray-600">
          <p>
            Sub-Total:{" "}
            <span className="font-semibold">
              {formatCurrencyIDR(invoice.subtotal)}
            </span>
          </p>
          <p>
            Discount Total:{" "}
            <span className="font-semibold">
              {formatCurrencyIDR(invoice.totalDiscount)}
            </span>
          </p>
          <p>
            Tax Base{" "}
            <span className="font-semibold">
              {formatCurrencyIDR(invoice.taxBase)}
            </span>
          </p>
        </div>
        <div className="space-y-1 text-gray-600 text-right md:text-right">
          <p>
            Total tax:{" "}
            <span className="font-semibold">
              {formatCurrencyIDR(invoice.totalTax)}
            </span>
          </p>
          <p className="text-base">
            Total invoice:{" "}
            <span className="font-semibold text-gray-900">
              {formatCurrencyIDR(invoice.total)}
            </span>
          </p>

          {hasTotalError && (
            <p className="text-xs text-red-500 mt-1">
              Total invoice must be more than 0. Check items and discounts.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}