// dari "50.000" -> 50000
export function parseRupiahToNumber(value: string): number {
  const clean = value.replace(/[^\d]/g, "");
  return Number(clean) || 0;
}

// dari 50000 -> "50.000"
export function formatNumberToRupiahInput(value: number): string {
  if (!value) return "";
  return value.toLocaleString("id-ID");
}