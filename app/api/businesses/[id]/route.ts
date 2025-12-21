// app/api/businesses/[id]/route.ts
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE = process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY; // <- server-only env

function getServerSupabase() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE) return null;
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE, { auth: { persistSession: false } });
}

export async function DELETE(req: Request, ctx: { params: any }) {
  const supabase = getServerSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "Missing Supabase server env." }, { status: 500 });
  }

  // NEXT: params may be a Promise in this Next version, so await it
  const rawParams = await ctx.params;
  const id = rawParams?.id;
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  try {
    const { error } = await supabase.from("businesses").delete().eq("id", id);
    if (error) {
      console.error("delete business error", error);

      // Detect foreign key (Postgres FK violation). Postgres code for FK = 23503.
      if ((error as any).code === "23503" || (error as any).message?.includes("violates foreign key")) {
        return NextResponse.json({
          error:
            "Cannot delete business: it has related records (customers/products/invoices). Delete or reassign them first.",
        }, { status: 409 });
      }

      // unique index violation or other DB error
      return NextResponse.json({ error: "Failed to delete business" }, { status: 500 });
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err) {
    console.error("unexpected", err);
    return NextResponse.json({ error: "Unexpected server error" }, { status: 500 });
  }
}