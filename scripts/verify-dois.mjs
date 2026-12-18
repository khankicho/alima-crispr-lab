#!/usr/bin/env node
/**
 * Verify every record in data/references.json against api.crossref.org.
 * Exits non-zero at the first mismatch: missing DOI, verified !== true,
 * HTTP failure, or a difference in DOI, title, year, first author, journal, or volume.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const file = resolve(process.cwd(), "data/references.json");

function fail(message) {
  console.error(`verify-dois: FAIL ${message}`);
  process.exit(1);
}

function decodeEntities(value) {
  return String(value ?? "")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
}

function normalize(value) {
  return decodeEntities(value)
    .normalize("NFKC")
    .replace(/<[^>]+>/g, " ")
    .replace(/[\u00a0\u2007\u202f]/g, " ")
    .replace(/[\u2010-\u2015\u2212]/g, "-")
    .replace(/[“”«»]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function crossrefYears(message) {
  const years = new Set();
  for (const key of ["issued", "published-print", "published-online", "published"]) {
    const year = message?.[key]?.["date-parts"]?.[0]?.[0];
    if (Number.isInteger(year)) years.add(year);
  }
  return years;
}

function firstFamily(message) {
  const author = Array.isArray(message?.author) ? message.author[0] : null;
  return author?.family || author?.name || "";
}

function recordFirstFamily(record) {
  const detail = Array.isArray(record.authors_detail) ? record.authors_detail[0] : null;
  if (detail?.family) return detail.family;
  const name = Array.isArray(record.authors) ? record.authors[0] : "";
  const parts = String(name || "").trim().split(/\s+/);
  return parts.at(-1) || "";
}

async function fetchWork(doi) {
  const url = "https://api.crossref.org/works/" + encodeURIComponent(doi);
  let last = "";
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(url, {
        headers: { "User-Agent": "crispr-ai-lab-verify-dois/1.0 (mailto:gatekeeper@localhost)" },
      });
      if (response.status === 200) return response.json();
      last = `HTTP ${response.status}`;
      if (response.status === 404) break;
    } catch (error) {
      last = error instanceof Error ? error.message : String(error);
    }
    await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
  }
  fail(`${doi}: Crossref request failed (${last})`);
}

let refs;
try {
  refs = JSON.parse(readFileSync(file, "utf8"));
} catch (error) {
  fail(`cannot read data/references.json (${error instanceof Error ? error.message : error})`);
}
if (!Array.isArray(refs) || refs.length === 0) fail("data/references.json is not a non-empty array");

const seen = new Map();
for (const record of refs) {
  const id = record?.id || "(no id)";
  const doi = String(record?.doi || "").trim();
  if (!doi) fail(`${id}: missing DOI`);
  if (record.verified !== true) fail(`${id} ${doi}: verified is not true`);
  const key = doi.toLowerCase();
  if (seen.has(key)) fail(`${id} ${doi}: duplicate DOI, also used by ${seen.get(key)}`);
  seen.set(key, id);

  const payload = await fetchWork(doi);
  const message = payload?.message;
  if (!message) fail(`${id} ${doi}: Crossref response has no message`);

  const remoteDoi = String(message.DOI || "").trim();
  if (remoteDoi.toLowerCase() !== key) {
    fail(`${id} ${doi}: Crossref returned DOI ${remoteDoi || "(empty)"}`);
  }

  const remoteTitle = Array.isArray(message.title) ? message.title[0] : message.title;
  if (!record.title || normalize(record.title) !== normalize(remoteTitle)) {
    fail(`${id} ${doi}: title mismatch\n  local: ${record.title}\n  crossref: ${remoteTitle}`);
  }

  const years = crossrefYears(message);
  const localYears = [record.year, record.year_print, record.year_online].filter((y) => Number.isInteger(y));
  if (localYears.length === 0 || !localYears.some((y) => years.has(y))) {
    fail(`${id} ${doi}: year mismatch\n  local: ${localYears.join(", ") || "(none)"}\n  crossref: ${[...years].join(", ") || "(none)"}`);
  }

  const localFamily = recordFirstFamily(record);
  const remoteFamily = firstFamily(message);
  if (remoteFamily && normalize(localFamily) !== normalize(remoteFamily)) {
    fail(`${id} ${doi}: first author mismatch\n  local: ${localFamily}\n  crossref: ${remoteFamily}`);
  }

  const remoteJournal = Array.isArray(message["container-title"]) ? message["container-title"][0] : message["container-title"];
  if (record.journal && remoteJournal && normalize(record.journal) !== normalize(remoteJournal)) {
    fail(`${id} ${doi}: journal mismatch\n  local: ${record.journal}\n  crossref: ${remoteJournal}`);
  }

  if (record.volume && message.volume && normalize(record.volume) !== normalize(message.volume)) {
    fail(`${id} ${doi}: volume mismatch\n  local: ${record.volume}\n  crossref: ${message.volume}`);
  }
}

console.log(`verify-dois: OK ${refs.length} records, all DOI resolved on api.crossref.org and metadata matched`);
