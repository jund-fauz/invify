// app/api/products/route.ts
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE = process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY;

function getServerSupabase() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE) return null;
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE, { auth: { persistSession: false } });
}

export async function POST(req: Request) {
  const supabase = getServerSupabase();
  if (!supabase) return NextResponse.json({ error: "Missing Supabase server env." }, { status: 500 });

  try {
    const body = await req.json();
    if (!body?.businessId || !body?.name) {
      return NextResponse.json({ error: "Missing fields (businessId, name)" }, { status: 400 });
    }

    const row = {
      business_id: body.businessId,
      name: body.name,
      description: body.description ?? null,
      unit_price: body.unitPrice ?? 0,
    };

    const { data, error } = await supabase.from("products").insert(row).select().limit(1).single();
    if (error) {
      console.error("insert product error", error);
      return NextResponse.json({ error: "Failed to insert product" }, { status: 500 });
    }

    return NextResponse.json({ product: data }, { status: 201 });
  } catch (err) {
    console.error("unexpected", err);
    return NextResponse.json({ error: "Unexpected server error" }, { status: 500 });
  }
}