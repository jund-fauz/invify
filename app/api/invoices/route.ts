// src/app/api/invoices/route.ts
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE = process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY;

function getSupabase() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE) {
    return null;
  }
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE, { auth: { persistSession: false } });
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const businessId = url.searchParams.get("business_id");

    if (!businessId) {
      return NextResponse.json({ data: [] }, { status: 200 });
    }

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ data: [] }, { status: 200 });
    }

    const isUUID = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(businessId);
    if (!isUUID) {
      return NextResponse.json({ data: [] }, { status: 200 });
    }

    const { data, error } = await supabase
      .from("invoices")
      .select("id, invoice_number, issue_date, due_date, status, total, customers(name) as customer_name")
      .eq("business_id", businessId)
      .order("issue_date", { ascending: false });

    if (error) {
      console.error("GET /api/invoices supabase error", error);
      return NextResponse.json({ error: "Failed to fetch invoices", data: [] }, { status: 500 });
    }

    return NextResponse.json({ data }, { status: 200 });
  } catch (err) {
    console.error("GET /api/invoices unexpected", err);
    return NextResponse.json({ error: "Unexpected server error", data: [] }, { status: 500 });
  }
}

function parseInvoiceSeq(invoiceNumber: string, year: number) {
  // matches INV-2025-0001 or INV-2025-1 (be tolerant)
  const re = new RegExp(`^INV-${year}-(\\d+)$`);
  const m = (invoiceNumber ?? "").match(re);
  if (!m) return null;
  const n = parseInt(m[1], 10);
  return Number.isFinite(n) ? n : null;
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (!body) return NextResponse.json({ error: "Missing body" }, { status: 400 });

    const supabase = getSupabase();

    // DEV fallback (no supabase): create fake invoice so frontend can continue
    if (!supabase) {
      const fake = {
        id: crypto.randomUUID(),
        invoice_number: body.invoiceNumber ?? `INV-${new Date().getFullYear()}-DEV-${Math.floor(Math.random() * 10000)}`,
        business_id: body.businessId,
        customer_id: body.customerId,
        issue_date: body.issueDate ?? new Date().toISOString().slice(0, 10),
        due_date: body.dueDate ?? new Date().toISOString().slice(0, 10),
        status: body.status ?? "draft",
        subtotal: body.subtotal ?? 0,
        total_discount: body.totalDiscount ?? 0,
        tax_base: body.taxBase ?? 0,
        total_tax: body.totalTax ?? 0,
        total: body.total ?? 0,
      };
      return NextResponse.json({ success: true, invoice: fake }, { status: 201 });
    }

    const {
      businessId,
      customerId,
      invoiceNumber: providedInvoiceNumber,
      issueDate,
      dueDate,
      status,
      notes,
      subtotal,
      totalDiscount,
      taxBase,
      totalTax,
      total,
      taxes,
      items,
    } = body;

    if (!businessId || !customerId) {
      return NextResponse.json({ error: "Missing businessId or customerId" }, { status: 400 });
    }

    // If client provided an invoice number -> ensure it's not duplicate for this business
    if (providedInvoiceNumber) {
      const { data: existing, error: findErr } = await supabase
        .from("invoices")
        .select("id")
        .eq("business_id", businessId)
        .eq("invoice_number", providedInvoiceNumber)
        .limit(1)
        .maybeSingle();

      if (findErr) {
        console.error("error checking provided invoice number", findErr);
        return NextResponse.json({ error: "Failed to validate invoice number" }, { status: 500 });
      }

      if (existing) {
        return NextResponse.json({ error: "Invoice number already exists for this business" }, { status: 409 });
      }
    }

    // If no invoice number provided -> auto-generate next sequence for this year
    let invoiceNumberToUse = providedInvoiceNumber ?? null;
    if (!invoiceNumberToUse) {
      const year = new Date().getFullYear();
      const prefix = `INV-${year}-`;

      // fetch all invoice_number with this prefix (small datasets ok; could be optimized later)
      const { data: rows, error: rowsErr } = await supabase
        .from("invoices")
        .select("invoice_number")
        .like("invoice_number", `${prefix}%`);

      if (rowsErr) {
        console.error("error fetching existing invoice numbers", rowsErr);
        return NextResponse.json({ error: "Failed to generate invoice number" }, { status: 500 });
      }

      let maxSeq = 0;
      if (Array.isArray(rows)) {
        for (const r of rows) {
          const seq = parseInvoiceSeq(r.invoice_number, year);
          if (seq && seq > maxSeq) maxSeq = seq;
        }
      }

      const nextSeq = maxSeq + 1;
      invoiceNumberToUse = `${prefix}${String(nextSeq).padStart(4, "0")}`;
    }

    // finally insert
    const { data: insertedInvoice, error: insertErr } = await supabase
      .from("invoices")
      .insert({
        business_id: businessId,
        customer_id: customerId,
        invoice_number: invoiceNumberToUse,
        issue_date: issueDate,
        due_date: dueDate,
        status: status ?? "draft",
        notes: notes ?? null,
        subtotal: subtotal ?? 0,
        total_discount: totalDiscount ?? 0,
        tax_base: taxBase ?? 0,
        total_tax: totalTax ?? 0,
        total: total ?? 0,
        taxes: taxes ?? null,
      })
      .select()
      .single();

    if (insertErr || !insertedInvoice) {
      // If insert failed because invoice_number unique constraint violated (race), return 409
      console.error("insert invoice error", insertErr);
      const message = insertErr?.message ?? "Failed to insert invoice";
      // naive check for duplicate constraint message (supabase/postgres)
      if (message.toLowerCase().includes("duplicate") || message.toLowerCase().includes("unique")) {
        return NextResponse.json({ error: "Invoice number conflict (duplicate). Try again." }, { status: 409 });
      }
      return NextResponse.json({ error: "Failed to insert invoice" }, { status: 500 });
    }

    // insert items if any
    if (Array.isArray(items) && items.length > 0) {
      const itemsToInsert = items.map((it: any) => ({
        invoice_id: insertedInvoice.id,
        product_id: it.productId ?? null,
        description: it.description,
        quantity: it.quantity,
        unit_price: it.unitPrice ?? it.unit_price ?? 0,
        discount_mode: it.discountMode ?? null,
        discount_percent: it.discountPercent ?? null,
        discount_value: it.discountValue ?? null,
        line_subtotal: it.lineSubtotal ?? it.line_subtotal ?? 0,
        line_discount: it.lineDiscount ?? it.line_discount ?? 0,
        line_total: it.lineTotal ?? it.line_total ?? 0,
      }));

      const { error: itemsErr } = await supabase.from("invoice_items").insert(itemsToInsert);
      if (itemsErr) {
        console.error("insert items error", itemsErr);
        // Note: we don't rollback inserted invoice here — keep simple for now
        return NextResponse.json({ error: "Failed to insert items" }, { status: 500 });
      }
    }

    return NextResponse.json({ success: true, invoice: insertedInvoice }, { status: 201 });
  } catch (err) {
    console.error("create invoice unexpected", err);
    return NextResponse.json({ error: "Unexpected server error" }, { status: 500 });
  }
}