type DraftEnvelope<T> = {
  v: 1;
  ts: number;
  data: T;
};

const now = () => Date.now();

function setDraft<T>(key: string, data: T) {
  const env: DraftEnvelope<T> = { v: 1, ts: now(), data };
  sessionStorage.setItem(key, JSON.stringify(env));
}

function getDraft<T>(key: string, ttlMs: number): T | null {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const env = JSON.parse(raw) as DraftEnvelope<T>;
    if (!env?.ts || now() - env.ts > ttlMs) {
      sessionStorage.removeItem(key);
      return null;
    }
    return env.data ?? null;
  } catch {
    sessionStorage.removeItem(key);
    return null;
  }
}

function clearDraft(key: string) {
  sessionStorage.removeItem(key);
}

// ─────────────────────────────────────────────────────────────────────────────
// Souq booking draft (آخر خطوة قبل تسجيل الدخول)
// ─────────────────────────────────────────────────────────────────────────────

const SOUQ_BOOKING_KEY = "souq:booking:draft:v1";
const SOUQ_BOOKING_TTL = 2 * 60 * 60 * 1000; // 2 hours

export type SouqBookingDraft = {
  serviceId: number;
  startDate: number;
  endDate: number;
  notes?: string;
};

export const souqBookingDraft = {
  set: (draft: SouqBookingDraft) => setDraft(SOUQ_BOOKING_KEY, draft),
  get: () => getDraft<SouqBookingDraft>(SOUQ_BOOKING_KEY, SOUQ_BOOKING_TTL),
  clear: () => clearDraft(SOUQ_BOOKING_KEY),
};

// ─────────────────────────────────────────────────────────────────────────────
// Mahfal event draft (تجربة قبل التسجيل)
// ─────────────────────────────────────────────────────────────────────────────

const MAHFAL_EVENT_KEY = "mahfal:event:draft:v1";
const MAHFAL_EVENT_TTL = 24 * 60 * 60 * 1000; // 24 hours

export type MahfalEventDraft = {
  name: string;
  eventDate?: string; // YYYY-MM-DD
  location?: string;
  budget?: string;
  eventType?: string;
};

export const mahfalEventDraft = {
  set: (draft: MahfalEventDraft) => setDraft(MAHFAL_EVENT_KEY, draft),
  get: () => getDraft<MahfalEventDraft>(MAHFAL_EVENT_KEY, MAHFAL_EVENT_TTL),
  clear: () => clearDraft(MAHFAL_EVENT_KEY),
};
