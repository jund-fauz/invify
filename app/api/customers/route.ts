// app/api/customers/route.ts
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
    // required: businessId, name, type
    if (!body?.businessId || !body?.name || !body?.type) {
      return NextResponse.json({ error: "Missing fields (businessId, name, type)" }, { status: 400 });
    }

    const row = {
      business_id: body.businessId,
      name: body.name,
      type: body.type,
      email: body.email ?? null,
      phone: body.phone ?? null,
      address: body.address ?? null,
      tax_id: body.taxId ?? null,
    };

    const { data, error } = await supabase.from("customers").insert(row).select().limit(1).single();
    if (error) {
      console.error("insert customer error", error);
      return NextResponse.json({ error: "Failed to insert customer" }, { status: 500 });
    }

    return NextResponse.json({ customer: data }, { status: 201 });
  } catch (err) {
    console.error("unexpected", err);
    return NextResponse.json({ error: "Unexpected server error" }, { status: 500 });
  }
}