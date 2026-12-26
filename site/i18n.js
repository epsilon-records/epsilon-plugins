// Shared i18n client/helper for the plugins site. Local-first language preference, optional
// EpsilonKit preference sync, locale routing helpers and Intl formatting. No dependencies.
//
// Contract (epsilonkit): GET/PUT https://epsilonkit.id/api/v1/me/preferences
// Responses carry X-API-Version: 1.
// GET 200 {language:"en"|"nl"|"de", updated_at}; PUT {language} -> same shape.
// Cross-site credentials: 'include'. Signed out 401; failure never breaks the page.

export const LOCALES = ["en", "nl", "de"];
export const DEFAULT_LOCALE = "en";
export const COOKIE_NAME = "eps_lang";
export const STORAGE_KEY = "eps_lang";
export const CENTRAL_PREFERENCES_URL = "https://epsilonkit.id/api/v1/me/preferences";
export const SITE_ORIGIN = "https://plugins.epsilonrecords.com";
// The 404 page keeps its English URL and content.
export const ENGLISH_ONLY_PATHS = new Set(["/404.html"]);

export function normalizeLocale(value) {
  if (typeof value !== "string") return null;
  const lower = value.trim().toLowerCase();
  if (LOCALES.includes(lower)) return lower;
  const base = lower.split(/[-_]/)[0];
  return LOCALES.includes(base) ? base : null;
}

export function parseAcceptLanguage(header) {
  if (typeof header !== "string" || !header.trim()) return null;
  const entries = header
    .split(",")
    .map((part, index) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.map((p) => /^\s*q\s*=\s*([0-9.]+)\s*$/i.exec(p)?.[1]).find(Boolean);
      const weight = q === undefined ? 1 : Number(q);
      return { tag: tag.trim(), weight: Number.isFinite(weight) ? weight : 0, index };
    })
    .filter((e) => e.tag && e.weight > 0)
    .sort((a, b) => b.weight - a.weight || a.index - b.index);
  for (const { tag } of entries) {
    if (tag === "*") continue;
    const locale = normalizeLocale(tag);
    if (locale) return locale;
  }
  return null;
}

export function localeFromPath(pathname) {
  if (typeof pathname !== "string") return DEFAULT_LOCALE;
  const path = pathname.startsWith("/") ? pathname : "/" + pathname;
  const match = /^\/(nl|de)(?:\/|$)/.exec(path);
  return match ? match[1] : DEFAULT_LOCALE;
}

export function stripLocale(pathname) {
  if (typeof pathname !== "string") return "/";
  const path = pathname.startsWith("/") ? pathname : "/" + pathname;
  const match = /^\/(?:nl|de)(?=\/|$)/.exec(path);
  if (!match) return path || "/";
  const rest = path.slice(match[0].length);
  return rest.startsWith("/") ? rest : "/" + rest;
}

export function isLocalizablePath(pathname) {
  const path = stripLocale(pathname);
  if (ENGLISH_ONLY_PATHS.has(path)) return false;
  if (path === "/" || path === "") return true;
  if (path.startsWith("/i18n/") || path.startsWith("/api/") || path.startsWith("/.netlify/")) {
    return false;
  }
  const last = path.split("/").pop() ?? "";
  if (last.includes(".")) return false;
  return true;
}

export function localizePath(pathname, locale, search = "", hash = "") {
  const normalized = normalizeLocale(locale) ?? DEFAULT_LOCALE;
  let raw = typeof pathname === "string" ? pathname : "/";
  if (!raw.startsWith("/")) raw = "/" + raw;
  const bare = stripLocale(raw);
  if (normalized === DEFAULT_LOCALE || !isLocalizablePath(bare)) return bare + search + hash;
  const prefixed = bare === "/" ? `/${normalized}/` : `/${normalized}${bare}`;
  return prefixed + search + hash;
}

export function formatDate(value, locale = DEFAULT_LOCALE, options = {}) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(normalizeLocale(locale) ?? DEFAULT_LOCALE, {
    day: "numeric",
    month: "long",
    year: "numeric",
    ...options,
  }).format(date);
}

export function formatDateTime(
  value,
  locale = DEFAULT_LOCALE,
  timeZone = "Europe/Amsterdam",
  options = {},
) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(normalizeLocale(locale) ?? DEFAULT_LOCALE, {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone,
    ...options,
  }).format(date);
}

export function formatNumber(value, locale = DEFAULT_LOCALE, options = {}) {
  return new Intl.NumberFormat(normalizeLocale(locale) ?? DEFAULT_LOCALE, options).format(value);
}

export function formatCurrency(value, currency = "EUR", locale = DEFAULT_LOCALE, options = {}) {
  return new Intl.NumberFormat(normalizeLocale(locale) ?? DEFAULT_LOCALE, {
    style: "currency",
    currency,
    ...options,
  }).format(value);
}

export function formatInTimeZone(
  value,
  locale = DEFAULT_LOCALE,
  timeZone = "Europe/Amsterdam",
  options = {},
) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(normalizeLocale(locale) ?? DEFAULT_LOCALE, {
    timeZone,
    dateStyle: "medium",
    timeStyle: "short",
    ...options,
  }).format(date);
}

// Parse a Cookie header or document.cookie string.
export function readCookie(name, cookieString) {
  const source = cookieString ?? (typeof document !== "undefined" ? document.cookie : "");
  for (const part of String(source ?? "").split(";")) {
    const eq = part.indexOf("=");
    if (eq < 0) continue;
    if (part.slice(0, eq).trim() !== name) continue;
    try {
      return decodeURIComponent(part.slice(eq + 1).trim());
    } catch {
      return part.slice(eq + 1).trim();
    }
  }
  return null;
}

export function readStoredLocale({ cookie, storage = null, documentRef, localStorageRef } = {}) {
  const doc = documentRef ?? (typeof document !== "undefined" ? document : null);
  const store =
    storage ?? localStorageRef ?? (typeof localStorage !== "undefined" ? localStorage : null);
  const fromCookie = normalizeLocale(readCookie(COOKIE_NAME, cookie ?? doc?.cookie ?? ""));
  if (fromCookie) return fromCookie;
  try {
    const fromStorage = normalizeLocale(store?.getItem?.(STORAGE_KEY));
    if (fromStorage) return fromStorage;
  } catch {
    /* private mode / disabled storage */
  }
  return null;
}

export function writeStoredLocale(locale, { documentRef, localStorageRef, locationRef } = {}) {
  const normalized = normalizeLocale(locale);
  if (!normalized) return null;
  const doc = documentRef ?? (typeof document !== "undefined" ? document : null);
  const store = localStorageRef ?? (typeof localStorage !== "undefined" ? localStorage : null);
  const loc = locationRef ?? (typeof location !== "undefined" ? location : null);
  try {
    const secure = loc?.protocol === "https:" ? "; Secure" : "";
    if (doc) {
      doc.cookie = `${COOKIE_NAME}=${normalized}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
    }
  } catch {
    /* ignore */
  }
  try {
    store?.setItem?.(STORAGE_KEY, normalized);
  } catch {
    /* ignore */
  }
  return normalized;
}

export function parsePreferencePayload(body) {
  if (!body || typeof body !== "object") return null;
  return normalizeLocale(body.language ?? body.locale ?? body.preferences?.language);
}

// The EpsilonKit ID session token, or null when nobody is signed in on this page. The API
// authenticates with `Authorization: Bearer <token>` only and ignores cookies, so a call without
// a token can only fail, and browsers log that failure as an error.
export async function getSessionToken(
  windowRef = typeof window !== "undefined" ? /** @type {any} */ (window) : null,
) {
  try {
    return (await windowRef?.Clerk?.session?.getToken?.()) || null;
  } catch {
    return null;
  }
}

export async function fetchCentralPreference({
  fetchImpl,
  getToken = getSessionToken,
  url = CENTRAL_PREFERENCES_URL,
  timeoutMs = 3000,
} = {}) {
  const doFetch = fetchImpl ?? (typeof fetch === "function" ? fetch : null);
  if (!doFetch) return { ok: false, locale: null, signedOut: false };
  const token = await getToken();
  if (!token) return { ok: false, locale: null, signedOut: true };
  try {
    const options = {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
    };
    const timer =
      timeoutMs && typeof AbortController !== "undefined"
        ? { controller: new AbortController(), id: null }
        : null;
    if (timer) {
      options.signal = timer.controller.signal;
      timer.id = setTimeout(() => timer.controller.abort(), timeoutMs);
    }
    try {
      const response = await doFetch(url, options);
      if (response?.status === 401 || response?.status === 403) {
        return { ok: false, locale: null, signedOut: true };
      }
      if (!response?.ok) return { ok: false, locale: null, signedOut: false };
      const body = await response.json().catch(() => null);
      const locale = parsePreferencePayload(body);
      return locale
        ? { ok: true, locale, signedOut: false }
        : { ok: false, locale: null, signedOut: false };
    } finally {
      if (timer?.id) clearTimeout(timer.id);
    }
  } catch {
    return { ok: false, locale: null, signedOut: false };
  }
}

export async function putCentralPreference(
  locale,
  { fetchImpl, getToken = getSessionToken, url = CENTRAL_PREFERENCES_URL, timeoutMs = 3000 } = {},
) {
  const normalized = normalizeLocale(locale);
  const doFetch = fetchImpl ?? (typeof fetch === "function" ? fetch : null);
  if (!normalized || !doFetch) return { ok: false, locale: normalized ?? null };
  const token = await getToken();
  if (!token) return { ok: false, locale: normalized };
  try {
    const options = {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ language: normalized }),
    };
    const timer =
      timeoutMs && typeof AbortController !== "undefined"
        ? { controller: new AbortController(), id: null }
        : null;
    if (timer) {
      options.signal = timer.controller.signal;
      timer.id = setTimeout(() => timer.controller.abort(), timeoutMs);
    }
    try {
      const response = await doFetch(url, options);
      if (!response?.ok) return { ok: false, locale: normalized };
      const body = await response.json().catch(() => null);
      return { ok: true, locale: parsePreferencePayload(body) ?? normalized };
    } finally {
      if (timer?.id) clearTimeout(timer.id);
    }
  } catch {
    return { ok: false, locale: normalized };
  }
}

// Explicit URL prefix wins for the rendered page. For a language preference
// (selector suggestion): central > local > Accept-Language > en.
export function resolveLocale({
  pathname = "/",
  central = null,
  stored = null,
  acceptLanguage = null,
} = {}) {
  if (typeof pathname === "string" && /^\/(nl|de)(?:\/|$)/.test(pathname))
    return localeFromPath(pathname);
  return (
    normalizeLocale(central) ??
    normalizeLocale(stored) ??
    parseAcceptLanguage(acceptLanguage) ??
    DEFAULT_LOCALE
  );
}

export function browserAcceptLanguage(nav = typeof navigator !== "undefined" ? navigator : null) {
  const list = nav?.languages?.length ? nav.languages : nav?.language ? [nav.language] : [];
  return list.join(",");
}

// Format elements marked with data-i18n-date/number/currency/timezone in the
// current page locale. Values are data attributes, never fetched or logged.
export function applyIntlFormatting(
  root = typeof document !== "undefined" ? document : null,
  locale = DEFAULT_LOCALE,
) {
  if (!root?.querySelectorAll) return;
  const loc = normalizeLocale(locale) ?? DEFAULT_LOCALE;
  for (const el of root.querySelectorAll("[data-i18n-date]")) {
    el.textContent = formatDate(
      el.dataset.i18nDate,
      loc,
      el.dataset.i18nOptions ? JSON.parse(el.dataset.i18nOptions) : {},
    );
  }
  for (const el of root.querySelectorAll("[data-i18n-datetime]")) {
    el.textContent = formatDateTime(
      el.dataset.i18nDatetime,
      loc,
      el.dataset.i18nTimezone || "Europe/Amsterdam",
      el.dataset.i18nOptions ? JSON.parse(el.dataset.i18nOptions) : {},
    );
  }
  for (const el of root.querySelectorAll("[data-i18n-number]")) {
    el.textContent = formatNumber(
      Number(el.dataset.i18nNumber),
      loc,
      el.dataset.i18nOptions ? JSON.parse(el.dataset.i18nOptions) : {},
    );
  }
  for (const el of root.querySelectorAll("[data-i18n-currency]")) {
    el.textContent = formatCurrency(
      Number(el.dataset.i18nCurrency),
      el.dataset.i18nCurrencyCode || "EUR",
      loc,
      el.dataset.i18nOptions ? JSON.parse(el.dataset.i18nOptions) : {},
    );
  }
  for (const el of root.querySelectorAll("[data-i18n-timezone]")) {
    el.textContent = formatInTimeZone(
      el.dataset.i18nTimezone,
      loc,
      el.dataset.i18nTimeZone || "Europe/Amsterdam",
      el.dataset.i18nOptions ? JSON.parse(el.dataset.i18nOptions) : {},
    );
  }
}

const catalogCache = new Map();
export async function loadCatalog(locale, { fetchImpl } = {}) {
  const normalized = normalizeLocale(locale) ?? DEFAULT_LOCALE;
  if (catalogCache.has(normalized)) return catalogCache.get(normalized);
  const doFetch = fetchImpl ?? (typeof fetch === "function" ? fetch : null);
  let catalog;
  if (doFetch) {
    try {
      const response = await doFetch(`/i18n/${normalized}.json`, { credentials: "same-origin" });
      if (response?.ok) catalog = await response.json();
    } catch {
      /* fall through to English data */
    }
  }
  if (!catalog) catalog = { locale: normalized, strings: {}, translations: {} };
  catalogCache.set(normalized, catalog);
  return catalog;
}

export function t(catalog, key, fallback = "") {
  return catalog?.strings?.[key] ?? fallback;
}

export async function initPage({ documentRef, windowRef, fetchImpl } = {}) {
  const doc = documentRef ?? (typeof document !== "undefined" ? document : null);
  if (!doc) return;
  const loc = windowRef ?? (typeof window !== "undefined" ? window : null);
  const pathname = loc?.location?.pathname ?? "/";
  const pageLocale = localeFromPath(pathname);
  const htmlLang = normalizeLocale(doc.documentElement?.lang) ?? pageLocale;
  if (doc.documentElement) doc.documentElement.lang = htmlLang;
  // The selector itself is static HTML from scripts/i18n-build.mjs, so it takes its space on the
  // first paint and the header does not move when this script runs.
  for (const select of doc.querySelectorAll("[data-lang-select]")) {
    select.addEventListener("change", async () => {
      const next = normalizeLocale(select.value) ?? DEFAULT_LOCALE;
      writeStoredLocale(next);
      // Finish the save first: leaving the page would cancel it. Instant when signed out.
      await putCentralPreference(next, { fetchImpl }).catch(() => {});
      const target = localizePath(
        pathname,
        next,
        loc.location.search ?? "",
        loc.location.hash ?? "",
      );
      if (loc.location) loc.location.assign(target);
    });
  }
  const catalog = await loadCatalog(pageLocale, { fetchImpl });
  applyIntlFormatting(doc, htmlLang);
  const strings = catalog?.strings ?? {};
  const themeLegend = doc.querySelector(".theme-switch legend");
  if (themeLegend && strings.theme) themeLegend.textContent = strings.theme;
  for (const input of doc.querySelectorAll(".theme-switch input[type=radio]")) {
    const span = input.parentElement?.querySelector("span");
    if (!span) continue;
    const key = { light: "themeLight", dark: "themeDark", system: "themeSystem" }[input.value];
    if (key && strings[key]) span.textContent = strings[key];
  }
  // Local-first with optional central sync. An explicit URL prefix always wins;
  // a signed-in central preference is authoritative; signed-out visitors make no
  // request and the local eps_lang cookie/localStorage stays the fallback.
  const central = await fetchCentralPreference({ fetchImpl });
  if (central.ok && central.locale) {
    writeStoredLocale(central.locale);
    const select = doc.querySelector("[data-lang-select]");
    if (select && pageLocale === DEFAULT_LOCALE) select.value = central.locale;
  } else if (!readStoredLocale() && pageLocale === DEFAULT_LOCALE) {
    const detected = parseAcceptLanguage(browserAcceptLanguage());
    const select = doc.querySelector("[data-lang-select]");
    if (detected && select) select.value = detected;
  }
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      initPage().catch(() => {});
    });
  } else {
    initPage().catch(() => {});
  }
  window.EpsilonI18n = {
    LOCALES,
    COOKIE_NAME,
    STORAGE_KEY,
    CENTRAL_PREFERENCES_URL,
    normalizeLocale,
    parseAcceptLanguage,
    localeFromPath,
    stripLocale,
    localizePath,
    resolveLocale,
    fetchCentralPreference,
    putCentralPreference,
    loadCatalog,
    t,
    formatDate,
    formatDateTime,
    formatNumber,
    formatCurrency,
    formatInTimeZone,
    applyIntlFormatting,
    browserAcceptLanguage,
  };
}
