// src/lib/invoice.ts

import {
  type DiscountMode,
  type InvoiceItem,
  type InvoiceState,
  type InvoiceTax,
} from "./types";

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

// Helper buat bikin item kosong (bisa dipakai di UI nanti)
export function createEmptyItem(): InvoiceItem {
  return {
    id: crypto.randomUUID(),
    description: "",
    quantity: 1,
    unitPrice: 0,
    discountMode: undefined,
    discountPercent: null,
    discountValue: null,
    lineSubtotal: 0,
    lineDiscount: 0,
    lineTotal: 0,
  };
}

// Helper buat bikin state invoice kosong
export function createEmptyInvoiceState(businessId: string): InvoiceState {
  const today = new Date();
  const issueDate = today.toISOString().slice(0, 10); // yyyy-mm-dd

  const due = new Date(today);
  due.setDate(due.getDate() + 7);
  const dueDate = due.toISOString().slice(0, 10);

  return {
    businessId,
    business: null,
    customerId: undefined,
    customer: null,

    invoiceNumber: "", // nanti diisi auto INV-...
    issueDate,
    dueDate,
    status: "draft",
    notes: "",

    items: [createEmptyItem()],
    taxes: [],

    subtotal: 0,
    totalDiscount: 0,
    taxBase: 0,
    totalTax: 0,
    total: 0,
  };
}

// ---- internal helpers untuk kalkulasi ----

function recalcItem(item: InvoiceItem): InvoiceItem {
  const quantity = item.quantity ?? 0;
  const unitPrice = item.unitPrice ?? 0;

  const lineSubtotal = quantity * unitPrice;

  let discountMode: DiscountMode | undefined = item.discountMode;
  let discountPercent = item.discountPercent ?? 0;
  let discountValue = item.discountValue ?? 0;

  if (!discountMode) {
    // tidak ada diskon
    discountPercent = 0;
    discountValue = 0;
  } else if (discountMode === "percent") {
    discountPercent = clamp(discountPercent, 0, 100);
    discountValue = (lineSubtotal * discountPercent) / 100;
  } else if (discountMode === "value") {
    discountValue = clamp(discountValue, 0, lineSubtotal);
    discountPercent =
      lineSubtotal === 0 ? 0 : (discountValue / lineSubtotal) * 100;
  }

  const lineDiscount = discountValue;
  const lineTotal = lineSubtotal - lineDiscount;

  return {
    ...item,
    discountMode,
    discountPercent,
    discountValue,
    lineSubtotal,
    lineDiscount,
    lineTotal,
  };
}

function recalcTax(tax: InvoiceTax, taxBase: number): InvoiceTax {
  const rate = tax.rate < 0 ? 0 : tax.rate;
  let amount = (taxBase * rate) / 100;

  if (tax.direction === "subtract") {
    amount = -amount;
  }

  return {
    ...tax,
    rate,
    amount,
  };
}

// ---- fungsi utama: hitung ulang invoice ----

export function recalculateInvoice(state: InvoiceState): InvoiceState {
  // 1. hitung ulang item
  const items = state.items.map(recalcItem);

  const subtotal = items.reduce((sum, item) => sum + item.lineSubtotal, 0);
  const totalDiscount = items.reduce(
    (sum, item) => sum + item.lineDiscount,
    0,
  );
  const taxBase = items.reduce((sum, item) => sum + item.lineTotal, 0);

  // 2. hitung ulang pajak
  const taxes = state.taxes.map((t) => recalcTax(t, taxBase));
  const totalTax = taxes.reduce((sum, t) => sum + t.amount, 0);

  const total = taxBase + totalTax;

  return {
    ...state,
    items,
    taxes,
    subtotal,
    totalDiscount,
    taxBase,
    totalTax,
    total,
  };
}