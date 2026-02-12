import { z } from "zod";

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

function toMaybeString(v: unknown): string | undefined {
  if (v === null || v === undefined) return undefined;
  if (typeof v === "string") return v;
  if (typeof v === "number") return String(v);
  return undefined;
}

export function parseLocalizedNumber(v: unknown): number | undefined {
  const s0 = toMaybeString(v);
  if (s0 === undefined) return undefined;
  const s = normalizeNumerals(s0).trim();
  if (s === "") return undefined;
  const normalized = s.replace(/,/g, "");
  const n = Number(normalized);
  if (!Number.isFinite(n)) return undefined;
  return n;
}

/**
 * Localized number schema - returns z.ZodNumber with .positive()/.min()/.max() support
 * Uses z.coerce.number() which natively returns ZodNumber
 */
export const zLocalizedNumber = (): z.ZodNumber => {
  return z.coerce.number({ invalid_type_error: "رقم غير صحيح" });
};

export const zLocalizedInt = (): z.ZodNumber => {
  return z.coerce.number({ invalid_type_error: "رقم غير صحيح" }).int();
};

export const zPhoneLike = () =>
  z.preprocess(
    (v) => {
      const s = toMaybeString(v);
      return s ? normalizeDigitsOnly(s) : v;
    },
    z.string().min(8, "رقم غير صحيح")
  );
