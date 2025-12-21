"use client";

import { useState } from "react";
import type { CustomerType, InvoiceState } from "@/lib/types";
import { useBusinessContext } from "@/context/BusinessContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AlertCircle, Plus } from "lucide-react";

type Props = {
  invoice: InvoiceState;
  customers: ReturnType<typeof useBusinessContext>["customers"];
  onCustomerChange: (customerId: string) => void;
  onMetaChange: (field: keyof InvoiceState, value: any) => void;
};

export function Step1CustomerMeta({
  invoice,
  customers,
  onCustomerChange,
  onMetaChange,
}: Props) {
  const { currentBusiness, addCustomer } = useBusinessContext();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [newCustomerName, setNewCustomerName] = useState("");
  const [newCustomerType, setNewCustomerType] = useState<CustomerType>("B2C");
  const [newCustomerEmail, setNewCustomerEmail] = useState("");
  const [newCustomerPhone, setNewCustomerPhone] = useState("");
  const [newCustomerAddress, setNewCustomerAddress] = useState("");

  const canSubmitNewCustomer = currentBusiness && newCustomerName.trim().length > 0;

  const handleSubmitNewCustomer = async () => {
    if (!currentBusiness || !canSubmitNewCustomer) return;

    try {
      const created = await addCustomer({
        businessId: currentBusiness.id,
        name: newCustomerName.trim(),
        type: newCustomerType,
        email: newCustomerEmail.trim() || undefined,
        phone: newCustomerPhone.trim() || undefined,
        address: newCustomerAddress.trim() || undefined,
        taxId: undefined,
      });

      onCustomerChange(created.id);
      onMetaChange("customer", created);

      // reset modal form
      setNewCustomerName("");
      setNewCustomerEmail("");
      setNewCustomerPhone("");
      setNewCustomerAddress("");
      setNewCustomerType("B2C");
      setIsModalOpen(false);
    } catch (err) {
      console.error("Failed to create customer", err);
      alert("Failed to create customer. See console for details.");
    }
  };

  const hasCustomerError = !invoice.customerId;
  const hasDateError =
    invoice.issueDate &&
    invoice.dueDate &&
    new Date(invoice.dueDate) < new Date(invoice.issueDate);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-50">
          Customer & Invoice Information
        </h2>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
          Select a customer and set invoice dates
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Customer Selection */}
        <div className={hasCustomerError ? "md:col-span-2" : ""}>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
              Customer *
            </label>
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
              <DialogTrigger asChild>
                <button className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-medium flex items-center gap-1">
                  <Plus className="w-3 h-3" />
                  Add Customer
                </button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Add New Customer</DialogTitle>
                  <DialogDescription>
                    Create a new customer to associate with this invoice
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                  <div>
                    <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2 block">
                      Customer Name *
                    </label>
                    <Input
                      placeholder="PT Example / Budi Santoso"
                      value={newCustomerName}
                      onChange={(e) => setNewCustomerName(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2 block">
                      Type
                    </label>
                    <Select value={newCustomerType} onValueChange={(val) => setNewCustomerType(val as CustomerType)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="B2B">B2B (Company)</SelectItem>
                        <SelectItem value="B2C">B2C (Individual)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2 block">
                      Email (optional)
                    </label>
                    <Input
                      type="email"
                      placeholder="finance@company.com"
                      value={newCustomerEmail}
                      onChange={(e) => setNewCustomerEmail(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2 block">
                      Phone Number (optional)
                    </label>
                    <Input
                      type="tel"
                      placeholder="+62..."
                      value={newCustomerPhone}
                      onChange={(e) => setNewCustomerPhone(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2 block">
                      Address (optional)
                    </label>
                    <Textarea
                      placeholder="Street address..."
                      rows={2}
                      value={newCustomerAddress}
                      onChange={(e) => setNewCustomerAddress(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-neutral-200 dark:border-neutral-800">
                  <Button variant="outline" onClick={() => setIsModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSubmitNewCustomer}
                    disabled={!canSubmitNewCustomer}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    Save Customer
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
          <Select value={invoice.customerId ?? ""} onValueChange={onCustomerChange}>
            <SelectTrigger className={hasCustomerError ? "border-red-500 focus:ring-red-500" : ""}>
              <SelectValue placeholder="Choose customer..." />
            </SelectTrigger>
            <SelectContent>
              {customers.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name} ({c.type})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {hasCustomerError && (
            <div className="flex items-center gap-2 mt-2 text-red-600 dark:text-red-400 text-xs">
              <AlertCircle className="w-4 h-4" />
              Customer is required
            </div>
          )}
        </div>

        {/* Invoice Number */}
        <div>
          <label className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 block mb-2">
            Invoice Number
          </label>
          <Input
            value={invoice.invoiceNumber}
            onChange={(e) => onMetaChange("invoiceNumber", e.target.value)}
            placeholder="INV-2025-0001"
          />
        </div>

        {/* Issue Date */}
        <div>
          <label className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 block mb-2">
            Issue Date *
          </label>
          <Input
            type="date"
            value={invoice.issueDate}
            onChange={(e) => onMetaChange("issueDate", e.target.value)}
          />
        </div>

        {/* Due Date */}
        <div className={hasDateError ? "md:col-span-2" : ""}>
          <label className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 block mb-2">
            Due Date *
          </label>
          <Input
            type="date"
            value={invoice.dueDate}
            onChange={(e) => onMetaChange("dueDate", e.target.value)}
            className={hasDateError ? "border-red-500 focus:ring-red-500" : ""}
          />
          {hasDateError && (
            <div className="flex items-center gap-2 mt-2 text-red-600 dark:text-red-400 text-xs">
              <AlertCircle className="w-4 h-4" />
              Due date cannot be before issue date
            </div>
          )}
        </div>
      </div>

      {/* Notes */}
      <div>
        <label className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 block mb-2">
          Notes (optional)
        </label>
        <Textarea
          placeholder="Thank you for your business! Please pay within 30 days."
          rows={3}
          value={invoice.notes ?? ""}
          onChange={(e) => onMetaChange("notes", e.target.value)}
        />
      </div>
    </div>
  );
}