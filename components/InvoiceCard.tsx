// src/components/InvoiceCard.tsx
"use client";

import React from "react";
import Link from "next/link";
import { formatCurrencyIDR } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Eye, Download, Calendar, User } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

type Props = {
  invoice: any; // row from API
  onToggleStatus?: (id: string, status: string) => Promise<void>;
};

export const InvoiceCard = ({ invoice, onToggleStatus }: Props) => {
  const id = invoice.id ?? invoice.invoice_id ?? invoice.idx ?? null;

  // defensive customer name resolution
  const customerName =
    invoice.customerName ??
    invoice.customer_name ??
    invoice.customers?.name ??
    invoice.customer?.name ??
    "-";

  const invoiceNumber = invoice.invoice_number ?? invoice.invoiceNumber ?? id ?? "-";
  const total = Number(invoice.total ?? invoice.total_amount ?? invoice.totalAmount ?? 0);
  const issueDate = invoice.issue_date ? new Date(invoice.issue_date).toLocaleDateString("id-ID") : "-";

  const getStatusColor = (status: string) => {
    switch (status) {
      case "draft":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400";
      case "sent":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400";
      case "paid":
        return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400";
      case "cancelled":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400";
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!onToggleStatus || !id) return;
    try {
      await onToggleStatus(id, newStatus);
    } catch (err) {
      console.error("toggle status failed", err);
    }
  };

  return (
    <Card className="hover:shadow-lg transition-all duration-300 overflow-hidden">
      <CardHeader className="pb-3 bg-linear-to-r from-neutral-50 to-neutral-100/50 dark:from-neutral-900/50 dark:to-neutral-800/50 border-b border-neutral-200 dark:border-neutral-800">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg text-neutral-900 dark:text-neutral-50">
              {invoiceNumber}
            </CardTitle>
            <div className="flex items-center gap-2 mt-2 text-sm text-neutral-600 dark:text-neutral-400">
              <User className="w-4 h-4" />
              {customerName}
            </div>
          </div>
          <Badge className={`${getStatusColor(invoice.status ?? "")} border-0`}>
            {invoice.status ?? "—"}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="pt-4">
        {/* Amount */}
        <div className="mb-4 pb-4 border-b border-neutral-200 dark:border-neutral-800">
          <p className="text-xs text-neutral-600 dark:text-neutral-400 mb-1">Total Amount</p>
          <p className="text-2xl font-bold text-neutral-900 dark:text-neutral-50">
            {formatCurrencyIDR(total)}
          </p>
        </div>

        {/* Date */}
        <div className="mb-4 pb-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-neutral-500" />
          <div>
            <p className="text-xs text-neutral-600 dark:text-neutral-400">Issue Date</p>
            <p className="text-sm font-medium text-neutral-900 dark:text-neutral-50">{issueDate}</p>
          </div>
        </div>

        {/* Status Selector */}
        <div className="mb-4">
          <label className="text-xs text-neutral-600 dark:text-neutral-400 block mb-2 font-medium">
            Change Status
          </label>
          <Select value={invoice.status ?? ""} onValueChange={handleStatusChange}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="sent">Sent</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <Link href={`/invoices/${id}`} className="flex-1">
            <Button
              variant="outline"
              size="sm"
              className="w-full gap-2"
            >
              <Eye className="w-4 h-4" />
              View
            </Button>
          </Link>

          <Link href={`/invoices/${id}/print?auto=1`} target="_blank" className="flex-1">
            <Button
              variant="outline"
              size="sm"
              className="w-full gap-2"
            >
              <Download className="w-4 h-4" />
              PDF
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
};

export default InvoiceCard;