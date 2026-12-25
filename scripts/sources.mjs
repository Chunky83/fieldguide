// Opens the address of every source and says which are gone, have moved to another site,
// or no longer show the title we give them. Only a page that is gone fails the run.
//
//   npm run sources                  every term
//   npm run sources bloom halftone   only these
//
// It needs the internet, and Chrome for a site that turns a plain request away. Some sites
// turn Chrome away too when a script drives it. Those are listed as SHUT: open them by hand.
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { runnerImport } from "vite";

const AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";
const AT_ONCE = 6;
const GONE = [404, 410];
const NO_SUCH_SITE = /ENOTFOUND|ERR_NAME_NOT_RESOLVED/;
// A scanned volume shows its own name, not the name of a paper inside it.
const SCANS = ["archive.org"];

const at = (file) => fileURLToPath(new URL(`../${file}`, import.meta.url));
const { module } = await runnerImport(at("src/data/sources.ts"), { resolve: { alias: { "@": at("src") } } });

const asked = process.argv.slice(2);
const unknown = asked.filter((id) => !(id in module.sources));
if (unknown.length > 0) {
  console.error(`No term named ${unknown.join(", ")}.`);
  process.exit(1);
}
const jobs = Object.entries(module.sources)
  .filter(([id]) => asked.length === 0 || asked.includes(id))
  .flatMap(([id, list]) => list.map((source) => ({ id, ...source })));

// The words of a title that say what it is about.
const words = (text) => new Set(text.toLowerCase().match(/[a-z]{4,}/g) ?? []);

function names(page, title) {
  const wanted = [...words(title)];
  const found = words(page);
  return wanted.length === 0 || wanted.filter((word) => found.has(word)).length * 2 >= wanted.length;
}

async function plainly(href) {
  const answer = await fetch(href, {
    headers: { "user-agent": AGENT, accept: "text/html,application/xhtml+xml,application/pdf;q=0.9,*/*;q=0.8" },
    signal: AbortSignal.timeout(25_000),
  });
  const page = /html/.test(answer.headers.get("content-type") ?? "") ? await answer.text() : null;
  if (page === null) await answer.body?.cancel();
  return { status: answer.status, end: answer.url, page };
}

let chrome;
async function withChrome(href) {
  chrome ??= await chromium.launch({ channel: "chrome", headless: true });
  const context = await chrome.newContext({ acceptDownloads: false });
  const tab = await context.newPage();
  try {
    const answer = await tab.goto(href, { waitUntil: "domcontentloaded", timeout: 30_000 });
    await tab.waitForTimeout(1500);
    return { status: answer.status(), end: tab.url(), page: await tab.content() };
  } finally {
    await context.close();
  }
}

async function look({ id, title, href }) {
  let seen;
  try {
    seen = await plainly(href);
    // Some sites answer a script with "not found" and a browser with the page.
    if (seen.status >= 400) seen = await withChrome(href);
  } catch (plain) {
    try {
      seen = await withChrome(href);
    } catch (error) {
      const why = `${plain.cause?.code ?? plain.message}, ${error.message.split("\n")[0]}`;
      return NO_SUCH_SITE.test(why) ? { id, href, gone: "has no site any more" } : { id, href, shut: why };
    }
  }
  if (GONE.includes(seen.status)) return { id, href, gone: `answers ${seen.status}` };
  if (seen.status >= 400) return { id, href, shut: `answers ${seen.status}` };
  const notes = [];
  // A move within one site is that site's own business. The title tells if the page is still the same.
  const { hostname } = new URL(href);
  if (hostname !== new URL(seen.end).hostname) notes.push(`now leads to ${seen.end}`);
  if (seen.page !== null && !SCANS.includes(hostname) && !names(seen.page, title)) {
    notes.push(`no longer shows the title "${title}"`);
  }
  return { id, href, notes };
}

const results = [];
const waiting = [...jobs];
await Promise.all(
  Array.from({ length: AT_ONCE }, async () => {
    for (let job = waiting.shift(); job; job = waiting.shift()) results.push(await look(job));
  }),
);
await chrome?.close();

const gone = results.filter((result) => result.gone);
const shut = results.filter((result) => result.shut);
const changed = results.filter((result) => result.notes?.length);
for (const { id, href, gone: why } of gone) console.log(`GONE   ${id}: ${href} ${why}`);
for (const { id, href, notes } of changed) console.log(`LOOK   ${id}: ${href} ${notes.join(", and ")}`);
for (const { id, href, shut: why } of shut) console.log(`SHUT   ${id}: ${href} ${why}`);
const fine = results.length - gone.length - shut.length - changed.length;
console.log(
  `${results.length} addresses: ${fine} as written, ${changed.length} to look at, ` +
    `${shut.length} shut to a script, ${gone.length} gone.`,
);
process.exit(gone.length > 0 ? 1 : 0);
