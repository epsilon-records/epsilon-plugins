// Unit tests for the i18n helpers. Run: node --test scripts/i18n.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  normalizeLocale,
  parseAcceptLanguage,
  localeFromPath,
  stripLocale,
  localizePath,
  isLocalizablePath,
  readCookie,
  readStoredLocale,
  formatDate,
  formatNumber,
  CENTRAL_PREFERENCES_URL,
  fetchCentralPreference,
  getSessionToken,
  putCentralPreference,
} from "../site/i18n.js";

test("the central preference client targets the versioned EpsilonKit API", () => {
  assert.equal(CENTRAL_PREFERENCES_URL, "https://epsilonkit.id/api/v1/me/preferences");
});

test("normalizeLocale accepts tags and rejects unknown ones", () => {
  assert.equal(normalizeLocale("NL"), "nl");
  assert.equal(normalizeLocale("de-DE"), "de");
  assert.equal(normalizeLocale("en_GB"), "en");
  assert.equal(normalizeLocale("fr"), null);
  assert.equal(normalizeLocale(null), null);
});

test("parseAcceptLanguage picks the highest weighted supported locale", () => {
  assert.equal(parseAcceptLanguage("de-DE,de;q=0.9,en;q=0.8"), "de");
  assert.equal(parseAcceptLanguage("fr;q=1, nl;q=0.7"), "nl");
  assert.equal(parseAcceptLanguage("fr, es"), null);
  assert.equal(parseAcceptLanguage("*"), null);
  assert.equal(parseAcceptLanguage(""), null);
});

test("locale routing keeps English unprefixed and all existing paths", () => {
  assert.equal(localeFromPath("/nl/install"), "nl");
  assert.equal(localeFromPath("/de"), "de");
  assert.equal(localeFromPath("/install"), "en");
  assert.equal(stripLocale("/nl/install"), "/install");
  assert.equal(stripLocale("/de/"), "/");
  assert.equal(stripLocale("/monolith"), "/monolith");
  assert.equal(localizePath("/", "nl"), "/nl/");
  assert.equal(localizePath("/install", "de"), "/de/install");
  assert.equal(localizePath("/nl/install", "en"), "/install");
  assert.equal(localizePath("/404.html", "nl"), "/404.html");
  assert.equal(localizePath("/fonts/x.woff2", "nl"), "/fonts/x.woff2");
});

test("isLocalizablePath excludes the 404, assets and API paths", () => {
  assert.equal(isLocalizablePath("/"), true);
  assert.equal(isLocalizablePath("/monolith"), true);
  assert.equal(isLocalizablePath("/404.html"), false);
  assert.equal(isLocalizablePath("/i18n/nl.json"), false);
  assert.equal(isLocalizablePath("/img/og.png"), false);
  assert.equal(isLocalizablePath("/api/me/preferences"), false);
});

test("readCookie reads eps_lang from a cookie string", () => {
  assert.equal(readCookie("eps_lang", "theme=dark; eps_lang=nl; x=1"), "nl");
  assert.equal(readCookie("eps_lang", "theme=dark"), null);
  assert.equal(readCookie("eps_lang", "eps_lang=de%2DDE"), "de-DE");
});

test("readStoredLocale prefers the cookie and falls back to localStorage", () => {
  assert.equal(
    readStoredLocale({ cookie: "eps_lang=nl", localStorageRef: { getItem: () => "de" } }),
    "nl",
  );
  assert.equal(readStoredLocale({ cookie: "", localStorageRef: { getItem: () => "de" } }), "de");
  assert.equal(readStoredLocale({ cookie: "", localStorageRef: { getItem: () => null } }), null);
});

test("Intl formatters use the locale", () => {
  assert.equal(formatNumber(1234.5, "de"), "1.234,5");
  assert.equal(formatNumber(1234.5, "en"), "1,234.5");
  assert.equal(formatDate("2026-12-23", "en"), "December 23, 2026");
  assert.match(formatDate("2026-12-23", "nl"), /23 december 2026/);
});

test("signed-out visitors make no central preference request", async () => {
  const fetchImpl = () => assert.fail("no request without a session token");
  assert.equal(await getSessionToken(null), null);
  assert.equal(await getSessionToken({}), null);
  assert.equal(await getSessionToken({ Clerk: { session: null } }), null);
  assert.deepEqual(await fetchCentralPreference({ fetchImpl }), {
    ok: false,
    locale: null,
    signedOut: true,
  });
  assert.deepEqual(await putCentralPreference("nl", { fetchImpl }), { ok: false, locale: "nl" });
});

test("signed-in visitors read and save the central preference with their session token", async () => {
  const windowRef = { Clerk: { session: { getToken: async () => "session-token" } } };
  const getToken = () => getSessionToken(windowRef);
  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push({ url, ...options });
    return { ok: true, status: 200, json: async () => ({ language: "de-DE" }) };
  };
  assert.deepEqual(await fetchCentralPreference({ fetchImpl, getToken }), {
    ok: true,
    locale: "de",
    signedOut: false,
  });
  assert.deepEqual(await putCentralPreference("de", { fetchImpl, getToken }), {
    ok: true,
    locale: "de",
  });
  assert.deepEqual(
    calls.map((c) => [c.method, c.url, c.headers.Authorization]),
    [
      ["GET", CENTRAL_PREFERENCES_URL, "Bearer session-token"],
      ["PUT", CENTRAL_PREFERENCES_URL, "Bearer session-token"],
    ],
  );
  assert.equal(calls[1].body, JSON.stringify({ language: "de" }));
});
