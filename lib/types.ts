// src/lib/types.ts

// ---------- Business ----------

export type Business = {
  id: string;
  ownerId: string;
  name: string;
  logoUrl?: string | null;
  address?: string | null;
  email?: string | null;
  phone?: string | null;
  taxId?: string | null;
  bankName?: string | null;
  bankAccountNumber?: string | null;
  bankAccountName?: string | null;
  currency?: string; // default: "IDR"
};

// ---------- Customer ----------

export type CustomerType = "B2B" | "B2C";

export type Customer = {
  id: string;
  businessId: string;
  name: string;
  type: CustomerType;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  taxId?: string | null;
};

// ---------- Product ----------

export type Product = {
  id: string;
  businessId: string;
  name: string;
  description?: string | null;
  unitPrice: number; // harga sebelum diskon
};

// ---------- Invoice detail ----------

export type DiscountMode = "percent" | "value";

export type InvoiceTaxDirection = "add" | "subtract";

export type InvoiceTax = {
  id: string;
  label: string;
  rate: number;
  direction: InvoiceTaxDirection;
  amount: number; // hasil hitung (bisa + atau -)
};

export type InvoiceItem = {
  id: string;
  invoiceId?: string | null;
  productId?: string | null;
  description: string;
  quantity: number;
  unitPrice: number;
  discountMode?: DiscountMode;
  discountPercent?: number | null;
  discountValue?: number | null;
  lineSubtotal: number;
  lineDiscount: number;
  lineTotal: number;
};

export type InvoiceStatus = "draft" | "sent" | "paid" | "cancelled";

// ---------- Invoice state di FE ----------

export type InvoiceState = {
  // context
  id?: string;
  businessId: string;
  business?: Business | null;

  customerId?: string;
  customer?: Customer | null;

  // meta
  invoiceNumber: string;
  issueDate: string; // ISO date string
  dueDate: string;   // ISO date string
  status: InvoiceStatus;
  notes?: string;

  // detail
  items: InvoiceItem[];
  taxes: InvoiceTax[];

  // summary
  subtotal: number;      // sum(lineSubtotal)
  totalDiscount: number; // sum(lineDiscount)
  taxBase: number;       // sum(lineTotal)
  totalTax: number;      // sum(taxes.amount)
  total: number;         // taxBase + totalTax
};