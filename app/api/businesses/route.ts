// app/api/businesses/route.ts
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
  if (!supabase) {
    return NextResponse.json({ error: "Missing Supabase server env." }, { status: 500 });
  }

  try {
    const body = await req.json();

    // required: ownerId, name
    if (!body?.ownerId || !body?.name) {
      return NextResponse.json({ error: "Missing ownerId or name" }, { status: 400 });
    }

    const row = {
      owner_id: body.ownerId,
      name: body.name,
      logo_url: body.logoUrl ?? null,
      address: body.address ?? null,
      email: body.email ?? null,
      phone: body.phone ?? null,
      tax_id: body.taxId ?? null,
      bank_name: body.bankName ?? null,
      bank_account_number: body.bankAccountNumber ?? null,
      bank_account_name: body.bankAccountName ?? null,
      currency: body.currency ?? "IDR",
    };

    const nameNormalized = (body.name || "").trim();

    const { data: existing } = await supabase
        .from("businesses")
        .select("id")
        .ilike("name", nameNormalized) // ilike is case-insensitive; but this checks exact match — better to use lower() in SQL
        .eq("owner_id", body.ownerId)
        .limit(1)
        .single();

    if (existing) {
        return NextResponse.json({ error: "Business with same name already exists for this owner" }, { status: 409 });
    }

    const { data, error } = await supabase.from("businesses").insert(row).select().limit(1).single();
    if (error) {
      console.error("insert business error", error);
      return NextResponse.json({ error: "Failed to insert business" }, { status: 500 });
    }

    return NextResponse.json({ business: data }, { status: 201 });
  } catch (err) {
    console.error("unexpected", err);
    return NextResponse.json({ error: "Unexpected server error" }, { status: 500 });
  }
}