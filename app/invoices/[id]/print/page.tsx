// src/app/invoices/[id]/print/page.tsx
import React from "react";
import { createClient } from "@supabase/supabase-js";
import { format as formatDate } from "date-fns";
import { formatCurrencyIDR } from "@/lib/format";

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

type Props = {
  params: { id: string } | Promise<{ id: string }>;
  searchParams?: { auto?: string } | Promise<{ auto?: string }>;
};

export default async function InvoicePrintPage({ params, searchParams }: Props) {
  // unwrap params if runtime provided a Promise
  const resolvedParams =
    params && typeof (params as any).then === "function"
      ? await (params as any)
      : params;
  const resolvedSearch =
    searchParams && typeof (searchParams as any).then === "function"
      ? await (searchParams as any)
      : searchParams;

  const id = resolvedParams?.id;
  if (!id) {
    return (
      <div className="p-6">
        <p>Missing invoice id.</p>
        <a href="/dashboard" className="text-sm text-blue-600">
          Back to dashboard
        </a>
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
      console.error("fetch invoice error", error);
      return (
        <div className="p-6">
          <p>Invoice not found.</p>
          <a href="/dashboard" className="text-sm text-blue-600">
            Back to dashboard
          </a>
        </div>
      );
    }

    // normalize taxes if stored as string
    if (typeof invoiceRow.taxes === "string") {
      try {
        invoiceRow.taxes = JSON.parse(invoiceRow.taxes);
      } catch {
        invoiceRow.taxes = [];
      }
    }

    const business = invoiceRow.businesses ?? invoiceRow.business ?? null;
    const customer = invoiceRow.customers ?? invoiceRow.customer ?? null;
    const items = invoiceRow.invoice_items ?? [];

    const issueDate = invoiceRow.issue_date
      ? formatDate(new Date(invoiceRow.issue_date), "yyyy-MM-dd")
      : "-";
    const dueDate = invoiceRow.due_date
      ? formatDate(new Date(invoiceRow.due_date), "yyyy-MM-dd")
      : "-";

    const autoPrint = resolvedSearch?.auto === "1";

    // Server-rendered HTML. No React client event handlers passed down to child components.
    // If autoPrint -> inject a small <script> to call window.print()
    return (
      <html lang="en">
        <head>
          <meta charSet="utf-8" />
          <meta name="viewport" content="width=device-width,initial-scale=1" />
          <title>Invoice {invoiceRow.invoice_number ?? id}</title>
          <style>{`
            /* Minimal print styles to mimic your preview as close as possible */
            body { font-family: Inter, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial; margin: 0; padding: 20px; color: #111; }
            .container { max-width: 900px; margin: 0 auto; }
            .invoice-box { border: 1px solid #ddd; border-radius: 8px; padding: 28px; }
            .header { display:flex; justify-content:space-between; align-items:flex-start; }
            h1 { margin: 0; font-size: 28px; }
            .meta { text-align: right; font-size: 12px; color:#444; }
            .section { margin-top: 20px; }
            .bill-to { font-weight: 600; margin-bottom: 6px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { padding: 8px 10px; border-bottom: 1px solid #e6e6e6; font-size: 14px; }
            th { text-align: left; background: #f9f9f9; }
            .totals { width: 300px; float: right; margin-top: 16px; }
            .right { text-align: right; }
            @media print {
              body { padding: 0; }
              .container { margin: 0; }
            }
          `}</style>
        </head>
        <body>
          <div className="container">
            <div className="invoice-box">
              <div className="header">
                <div>
                  <p style={{ margin: 0, color: "#777", fontSize: 12 }}>INVOICE</p>
                  <h1>{invoiceRow.invoice_number ?? id}</h1>
                  <div style={{ marginTop: 12, color: "#444" }}>
                    <div>Issue Date: <strong>{issueDate}</strong></div>
                    <div>Due Date: <strong>{dueDate}</strong></div>
                  </div>
                </div>
                <div className="meta">
                  <div style={{ fontWeight: 600 }}>{business?.name ?? "-"}</div>
                  {business?.address && <div>{business.address}</div>}
                  {business?.email && <div>{business.email}</div>}
                  {business?.phone && <div>{business.phone}</div>}
                </div>
              </div>

              <div className="section">
                <div className="bill-to">Bill to</div>
                <div style={{ fontWeight: 600 }}>{customer?.name ?? "-"}</div>
                {customer?.address && <div>{customer.address}</div>}
                {customer?.email && <div>{customer.email}</div>}
                {customer?.phone && <div>{customer.phone}</div>}
              </div>

              <table>
                <thead>
                  <tr>
                    <th>Description</th>
                    <th style={{ width: 80, textAlign: "center" }}>Qty</th>
                    <th style={{ width: 160, textAlign: "right" }}>Price</th>
                    <th style={{ width: 160, textAlign: "right" }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={4} style={{ textAlign: "center", color: "#888", padding: 28 }}>
                        No items
                      </td>
                    </tr>
                  ) : (
                    items.map((it: any) => (
                      <tr key={it.id ?? Math.random()}>
                        <td>{it.description ?? "-"}</td>
                        <td style={{ textAlign: "center" }}>{it.quantity ?? 0}</td>
                        <td style={{ textAlign: "right" }}>{formatCurrencyIDR(Number(it.unit_price ?? it.unitPrice ?? 0))}</td>
                        <td style={{ textAlign: "right" }}>{formatCurrencyIDR(Number(it.line_total ?? it.lineTotal ?? it.line_total ?? 0))}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>

              <div className="totals">
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <div>Sub-Total</div>
                  <div className="right">{formatCurrencyIDR(Number(invoiceRow.subtotal ?? invoiceRow.subtotal ?? 0))}</div>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <div>Total Discount</div>
                  <div className="right">{formatCurrencyIDR(Number(invoiceRow.total_discount ?? invoiceRow.totalDiscount ?? 0))}</div>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <div>Total Tax</div>
                  <div className="right">{formatCurrencyIDR(Number(invoiceRow.total_tax ?? invoiceRow.totalTax ?? 0))}</div>
                </div>
                <hr />
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700 }}>
                  <div>Total</div>
                  <div className="right">{formatCurrencyIDR(Number(invoiceRow.total ?? 0))}</div>
                </div>
              </div>

              <div style={{ clear: "both", marginTop: 56, color: "#666", fontSize: 12 }}>
                <div>Payment Detail:</div>
                {business?.bank_name && <div>{business.bank_name}</div>}
                {business?.bank_account_number && <div>{business.bank_account_number} a.n {business.bank_account_name ?? ""}</div>}
              </div>
            </div>
          </div>

          {/* Auto print script (only plain script; no React handlers) */}
          {autoPrint ? (
            <script
              // eslint-disable-next-line react/no-danger
              dangerouslySetInnerHTML={{
                __html: `
                  (function(){
                    try {
                      window.print();
                      setTimeout(function(){ window.close(); }, 2000);
                    } catch (e) {
                      console.error(e);
                    }
                  })();
                `,
              }}
            />
          ) : null}
        </body>
      </html>
    );
  } catch (err) {
    console.error("Invoice print page error", err);
    return (
      <div className="p-6">
        <p>Failed to load invoice for printing.</p>
        <a href="/dashboard" className="text-sm text-blue-600">
          Back to dashboard
        </a>
      </div>
    );
  }
}