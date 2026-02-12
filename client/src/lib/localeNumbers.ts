const ARABIC_INDIC = "٠١٢٣٤٥٦٧٨٩";
const EASTERN_ARABIC_INDIC = "۰۱۲۳۴۵۶۷۸۹";

export function normalizeNumerals(input: string): string {
  let s = String(input);
  for (let i = 0; i < 10; i++) {
    const western = String(i);
    s = s.split(ARABIC_INDIC[i]!).join(western);
    s = s.split(EASTERN_ARABIC_INDIC[i]!).join(western);
  }
  s = s.replace(/٬/g, ",").replace(/٫/g, ".");
  return s;
}

export function normalizeDigitsOnly(input: string): string {
  return normalizeNumerals(input).replace(/\D+/g, "");
}

export function parseLocalizedInt(input: string): number {
  const n = Number(normalizeNumerals(input).replace(/,/g, "").trim());
  if (!Number.isFinite(n)) return 0;
  return Math.trunc(n);
}
