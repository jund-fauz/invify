// components/invoices/DownloadInvoiceButton.tsx
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  invoiceId: string;
  invoiceNumber?: string | null;
  method?: "pdf" | "print"; // "pdf" = fetch api/pdf, "print" = open /invoices/:id/print?auto=1
  redirectToDashboard?: boolean; // only for pdf method (mimic new/page behaviour)
  className?: string;
  openInNewTab?: boolean; // for print method, open in new tab/window
};

export default function DownloadInvoiceButton({
  invoiceId,
  invoiceNumber,
  method = "pdf",
  redirectToDashboard = false,
  className,
  openInNewTab = true,
}: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleFetchPdf = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/invoices/${invoiceId}/pdf`);
      if (!res.ok) {
        const text = await res.text().catch(() => "");
        console.error("PDF fetch failed", text);
        alert("Failed to download PDF. See console.");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `invoice-${invoiceNumber ?? invoiceId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      if (redirectToDashboard) {
        router.push("/dashboard");
      }
    } catch (err) {
      console.error("download error", err);
      alert("Error while downloading PDF. See console.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenPrintPage = () => {
    // open print page: auto=1 triggers window.print() then close (as in your print page)
    const url = `/invoices/${invoiceId}/print?auto=1`;
    if (openInNewTab) {
      // open in new tab/window so current page remains intact
      window.open(url, "_blank", "noopener,noreferrer");
    } else {
      // try to open in same tab
      window.location.href = url;
    }
  };

  const handleClick = async () => {
    if (method === "pdf") {
      await handleFetchPdf();
    } else {
      handleOpenPrintPage();
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={className ?? "px-3 py-1.5 border rounded text-sm"}
      disabled={loading}
    >
      {loading ? (method === "pdf" ? "Downloading..." : "Opening...") : (method === "pdf" ? "Download PDF" : "Print / Download")}
    </button>
  );
}