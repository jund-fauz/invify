// app/api/invoices/[id]/send/route.ts
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import sgMail from "@sendgrid/mail";
import { PDFDocument, StandardFonts } from "pdf-lib"; // used in helper below
// Reuse same pdf builder as PDF route if possible; for simplicity we re-import logic
import { buildInvoicePdfBytes as buildPdf } from "../../../../invoices/_pdf_helper"; 
// NOTE: We'll provide an _pdf_helper below OR you can copy the build function into this file.
// For clarity in this example I'll show a single-file approach afterward.

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE = process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY;
const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY;
const FROM_EMAIL = process.env.SEND_FROM_EMAIL ?? "noreply@example.test";

if (SENDGRID_API_KEY) sgMail.setApiKey(SENDGRID_API_KEY);

function getSupabase() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE) {
    throw new Error("Missing Supabase server env (NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY).");
  }
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE, { auth: { persistSession: false } });
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!SENDGRID_API_KEY) {
      console.error("Missing SENDGRID_API_KEY");
      return NextResponse.json({ error: "Missing sendgrid key" }, { status: 500 });
    }

    const { id } = await params;
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

    const body = await req.json();
    const manualEmail: string | undefined = body?.email?.trim();

    const supabase = getSupabase();

    const { data: invoiceRow, error } = await supabase
      .from("invoices")
      .select("*, invoice_items(*), customers(*), businesses(*)")
      .eq("id", id)
      .single();

    if (error || !invoiceRow) {
      console.error("fetch invoice error", error);
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }

    const recipient = manualEmail || invoiceRow.customers?.email;
    if (!recipient) {
      return NextResponse.json({ error: "No recipient email provided or found on customer" }, { status: 400 });
    }

    // If manual email provided and customer exists, persist it
    if (manualEmail && invoiceRow.customers?.id) {
      await supabase.from("customers").update({ email: manualEmail }).eq("id", invoiceRow.customers.id);
    }

    // Generate PDF bytes using same builder. To avoid duplication, you can extract builder to a shared helper file.
    // Here I'll inline a tiny call to the pdf route by calling buildPdf-like logic.
    // For maintainability, extract buildInvoicePdfBytes into a shared module; below I assume it's exported.
    // If you didn't create a helper file, copy-paste the same buildInvoicePdfBytes function here instead.
    const pdfBytes = await buildPdf(invoiceRow);

    // Send via SendGrid
    const msg = {
      to: recipient,
      from: FROM_EMAIL,
      subject: `Invoice ${invoiceRow.invoice_number}`,
      text: `Please find attached invoice ${invoiceRow.invoice_number}`,
      attachments: [
        {
          content: Buffer.from(pdfBytes).toString("base64"),
          filename: `invoice-${invoiceRow.invoice_number ?? id}.pdf`,
          type: "application/pdf",
          disposition: "attachment",
        },
      ],
    };

    await sgMail.send(msg);

    // update invoice status to 'sent'
    await supabase.from("invoices").update({ status: "sent" }).eq("id", id);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("send route error", err);
    return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
  }
}