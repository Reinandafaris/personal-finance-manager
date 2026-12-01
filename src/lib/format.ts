export function money(value: number, currency = "AUD") {
  return new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency,
    maximumFractionDigits: 2
  }).format(value || 0);
}

export function shortDate(value: string) {
  return new Intl.DateTimeFormat("en-AU", {
    day: "2-digit", month: "short", year: "numeric"
  }).format(new Date(value));
}
