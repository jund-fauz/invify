// src/lib/format.ts

// Format angka ke Rupiah: 50000 -> "Rp50.000,00"
export function formatCurrencyIDR(value: number): string {
  if (Number.isNaN(value)) return "Rp0,00";

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 2,
  }).format(value);
}

// Format tanpa simbol (kalau butuh: "50.000,00")
export function formatNumberIDR(value: number): string {
  if (Number.isNaN(value)) return "0,00";

  return new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

// Parse string "50.000,00" -> 50000
// Dipakai kalau nanti kamu pakai input yang kelihatan format Rupiah
export function parseIDRToNumber(input: string): number {
  if (!input) return 0;

  // buang spasi & "Rp"
  let cleaned = input.replace(/\s/g, "").replace(/[Rr][Pp]/, "");

  // ganti titik jadi kosong (thousands separator)
  cleaned = cleaned.replace(/\./g, "");

  // ganti koma jadi titik (decimal separator)
  cleaned = cleaned.replace(",", ".");

  const n = Number(cleaned);
  return Number.isNaN(n) ? 0 : n;
}