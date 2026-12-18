/** Client-safe locale helpers (no node imports). */
export type Lang = "en" | "ru" | "kk";

/** Pick the string for the locale; Kazakh falls back to Russian, then English. */
export function pick<T>(locale: Lang, v: { en: T; ru: T; kk?: T }): T {
  if (locale === "kk") return v.kk ?? v.ru;
  return v[locale];
}

export function prefixFor(locale: Lang) {
  return locale === "en" ? "" : "/" + locale;
}
