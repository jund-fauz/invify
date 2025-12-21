import React from "react";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";
import { format as formatDate } from "date-fns";
import { formatCurrencyIDR } from "@/lib/format";
import DownloadInvoiceButton from "@/components/invoices/DownloadInvoiceButton";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE = process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY;

function getServerSupabase() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE) {
    throw new Error(
      "Missing Supabase server env (NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY)."
    );
  }
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE, {
    auth: { persistSession: false },
  });
}

export default async function InvoiceDetailPage({ params }: { params: any }) {
  const resolvedParams = typeof params?.then === "function" ? await params : params;
  const id = resolvedParams?.id;

  if (!id) {
    return (
      <div className="p-6">
        <p>Missing invoice id.</p>
        <Link href="/dashboard" className="text-sm text-blue-600">
          Back to dashboard
        </Link>
      </div>
    );
  }

  try {
    const supabase = getServerSupabase();
    const { data: invoiceRow, error } = await supabase
      .from("invoices")
      .select("*, invoice_items(*), customers(*), businesses(*)")
      .eq("id", id)
      .single();

    if (error || !invoiceRow) {
      return (
        <div className="p-6">
          <p>Invoice not found.</p>
          <Link href="/dashboard" className="text-sm text-blue-600">
            Back to dashboard
          </Link>
        </div>
      );
    }

    if (typeof invoiceRow.taxes === "string") {
      try {
        invoiceRow.taxes = JSON.parse(invoiceRow.taxes);
      } catch {
        invoiceRow.taxes = [];
      }
    }

    const issueDate = invoiceRow.issue_date
      ? formatDate(new Date(invoiceRow.issue_date), "yyyy-MM-dd")
      : "-";
    const dueDate = invoiceRow.due_date
      ? formatDate(new Date(invoiceRow.due_date), "yyyy-MM-dd")
      : "-";

    const business = invoiceRow.businesses ?? invoiceRow.business ?? null;
    const customer = invoiceRow.customers ?? invoiceRow.customer ?? null;
    const items = invoiceRow.invoice_items ?? [];

    return (
      <div className="max-w-4xl mx-auto p-6 bg-white">
        <div className="flex items-start justify-between mb-6">
          <div>
            <p className="text-xs text-gray-500 tracking-widest">INVOICE</p>
            <h1 className="text-2xl font-semibold">
              {invoiceRow.invoice_number ?? invoiceRow.id}
            </h1>
            <div className="mt-3 text-sm text-gray-600">
              <div>
                Issue Date: <span className="font-medium">{issueDate}</span>
              </div>
              <div>
                Due Date: <span className="font-medium">{dueDate}</span>
              </div>
              <div>
                Status: <span className="font-medium">{invoiceRow.status}</span>
              </div>
            </div>
          </div>

          <div className="text-right">
            <div className="font-semibold">{business?.name ?? "-"}</div>
            {business?.address && (
              <div className="text-sm text-gray-600">{business.address}</div>
            )}
            {business?.email && (
              <div className="text-sm text-gray-600">{business.email}</div>
            )}
            {business?.phone && (
              <div className="text-sm text-gray-600">{business.phone}</div>
            )}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div>
            <p className="text-xs text-gray-500 mb-1">Bill to</p>
            <div className="font-medium">{customer?.name ?? "-"}</div>
            {customer?.address && (
              <div className="text-sm text-gray-600">{customer.address}</div>
            )}
            {customer?.email && (
              <div className="text-sm text-gray-600">{customer.email}</div>
            )}
            {customer?.phone && (
              <div className="text-sm text-gray-600">{customer.phone}</div>
            )}
          </div>

          <div className="text-sm text-right">
            <div>
              Subtotal: <span className="font-medium">{formatCurrencyIDR(Number(invoiceRow.subtotal ?? 0))}</span>
            </div>
            <div>
              Total Discount: <span className="font-medium">{formatCurrencyIDR(Number(invoiceRow.total_discount ?? invoiceRow.totalDiscount ?? 0))}</span>
            </div>
            <div>
              Total Tax: <span className="font-medium">{formatCurrencyIDR(Number(invoiceRow.total_tax ?? invoiceRow.totalTax ?? 0))}</span>
            </div>
            <div className="mt-2 text-lg font-semibold">Total: {formatCurrencyIDR(Number(invoiceRow.total ?? 0))}</div>
          </div>
        </div>

        <div className="overflow-x-auto mb-6">
          <table className="min-w-full text-sm border">
            <thead className="bg-gray-50">
              <tr>
                <th className="border px-2 py-2 text-left">Description</th>
                <th className="border px-2 py-2 text-right">Qty</th>
                <th className="border px-2 py-2 text-right">Price</th>
                <th className="border px-2 py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td className="border px-2 py-4 text-center text-gray-500" colSpan={4}>No items</td>
                </tr>
              ) : (
                items.map((it: any) => (
                  <tr key={it.id}>
                    <td className="border px-2 py-2 align-top">{it.description ?? "-"}</td>
                    <td className="border px-2 py-2 text-right align-top">{it.quantity ?? 0}</td>
                    <td className="border px-2 py-2 text-right align-top">{formatCurrencyIDR(Number(it.unit_price ?? it.unitPrice ?? 0))}</td>
                    <td className="border px-2 py-2 text-right align-top">{formatCurrencyIDR(Number(it.line_total ?? it.lineTotal ?? 0))}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex gap-2 justify-end">
            <DownloadInvoiceButton
                invoiceId={id}
                invoiceNumber={invoiceRow.invoice_number ?? invoiceRow.id}
                method="print"
                openInNewTab={true}
                className="px-3 py-1.5 border rounded text-sm hover:cursor-pointer"
            />
            <Link href="/dashboard" className="px-3 py-1.5 border rounded text-sm">Back</Link>
        </div>
      </div>
    );
  } catch (err) {
    console.error("Invoice detail page error", err);
    return (
      <div className="p-6">
        <p>Failed to load invoice.</p>
        <Link href="/dashboard" className="text-sm text-blue-600">
          Back to dashboard
        </Link>
      </div>
    );
  }
}