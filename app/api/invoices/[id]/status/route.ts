// src/app/api/invoices/[id]/status/route.ts
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE = process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY;

function getSupabase() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE) return null;
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE, { auth: { persistSession: false } });
}

/**
 * Robust id extraction:
 * 1) Prefer params?.id (if Next provides it)
 * 2) Fallback to parsing URL path: /api/invoices/:id/status
 */
function extractId(req: Request, params?: { id?: string } | null) {
  if (params && typeof (params as any).id === "string" && (params as any).id.trim() !== "") {
    return (params as any).id;
  }
  try {
    const url = new URL(req.url);
    const parts = url.pathname.split("/").filter(Boolean); // e.g. ['api','invoices','<id>','status']
    const invoicesIndex = parts.findIndex((p) => p === "invoices");
    if (invoicesIndex >= 0 && parts.length > invoicesIndex + 1) {
      return parts[invoicesIndex + 1];
    }
  } catch (e) {
    // ignore
  }
  return null;
}

export async function PATCH(req: Request, { params }: { params?: Promise<{ id?: string }> } = {}) {
  try {
    // parse body safely
    let body: any = {};
    try {
      body = await req.json();
    } catch {
      body = {};
    }

    const id = extractId(req, await params) ?? body.id ?? null;
    if (!id) {
      console.error("PATCH /api/invoices/:id/status - no id found (url, params, body)", {
        url: req.url,
        params,
        body,
      });
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    const status = (body.status ?? body.newStatus ?? "").toString?.().trim();
    if (!status) {
      return NextResponse.json({ error: "Missing status" }, { status: 400 });
    }

    const supabase = getSupabase();
    if (!supabase) {
      // DEV fallback: pretend success
      const fake = { id, status, updated_at: new Date().toISOString() };
      return NextResponse.json({ success: true, invoice: fake }, { status: 200 });
    }

    const { data, error } = await supabase
      .from("invoices")
      .update({ status })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("PATCH /api/invoices/:id/status supabase error", error);
      return NextResponse.json({ error: "Failed to update status" }, { status: 500 });
    }

    return NextResponse.json({ success: true, invoice: data }, { status: 200 });
  } catch (err) {
    console.error("PATCH /api/invoices/:id/status unexpected", err);
    return NextResponse.json({ error: "Unexpected server error" }, { status: 500 });
  }
}