// src/app/api/invoices/[id]/pdf/route.ts
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { buildInvoicePdfBytes } from "@/lib/pdf";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE = process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY;

function getSupabase() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE) {
    return null;
  }
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE, {
    auth: { persistSession: false },
  });
}

function extractIdFromRequest(req: Request, params?: { id?: string }) {
  // prefer params.id when provided by Next.js
  if (params?.id) return String(params.id);

  try {
    const url = new URL(req.url);
    // path like: /api/invoices/<id>/pdf
    const parts = url.pathname.split("/").filter(Boolean);
    // find 'invoices' segment then take the next as id
    const invoiceIndex = parts.findIndex((p) => p === "invoices");
    if (invoiceIndex >= 0 && parts.length > invoiceIndex + 1) {
      return parts[invoiceIndex + 1];
    }
  } catch (e) {
    // ignore
  }
  return undefined;
}

function isProbablyUuid(v?: string) {
  if (!v) return false;
  return /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(
    v,
  );
}

export async function GET(req: Request, context?: { params?: Promise<{ id?: string }> }) {
  try {
    const id = extractIdFromRequest(req, await context?.params);

    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    if (!isProbablyUuid(id)) {
      return NextResponse.json({ error: "Invalid invoice id" }, { status: 400 });
    }

    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json(
        { error: "Missing Supabase server envvars (server PDF requires service role)" },
        { status: 500 },
      );
    }

    const { data: invoiceRow, error } = await supabase
      .from("invoices")
      .select("*, invoice_items(*), customers(*), businesses(*)")
      .eq("id", id)
      .single();

    if (error || !invoiceRow) {
      console.error("fetch invoice error", error);
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }

    // ensure taxes parsed if stored as string
    if (typeof invoiceRow.taxes === "string") {
      try {
        invoiceRow.taxes = JSON.parse(invoiceRow.taxes);
      } catch {
        invoiceRow.taxes = [];
      }
    }

    // build PDF bytes (should return Uint8Array | Buffer)
    const pdfBytes = await buildInvoicePdfBytes(invoiceRow);

    // ensure a Buffer body for Response (works well with Next dev)
    const body =
      pdfBytes instanceof Uint8Array
        ? Buffer.from(pdfBytes)
        : Buffer.from(await (pdfBytes as any).arrayBuffer?.() ?? pdfBytes);

    return new Response(body as unknown as BodyInit, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename=invoice-${invoiceRow.invoice_number ?? id}.pdf`,
      },
    });
  } catch (err) {
    console.error("pdf route error", err);
    return NextResponse.json({ error: "Server error generating PDF" }, { status: 500 });
  }
}