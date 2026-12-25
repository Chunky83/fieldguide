// Opens the address of every source and says which are gone, have moved to another site,
// or no longer show the title we give them. Only a page that is gone fails the run.
//
//   npm run sources                  every term
//   npm run sources bloom halftone   only these
//
// It needs the internet, and Chrome for a site that turns a plain request away. Some sites
// turn Chrome away too when a script drives it. Those are listed as SHUT: open them by hand.
// When no address answers at all, it says so and judges none of them.
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { runnerImport } from "vite";

const AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";
const ACCEPT = "text/html,application/xhtml+xml,application/pdf;q=0.9,*/*;q=0.8";
const AT_ONCE = 6;
const GONE = [404, 410];
const NO_SUCH_SITE = /ENOTFOUND|ERR_NAME_NOT_RESOLVED/;
const UNSHOWN = /ERR_HTTP_RESPONSE_CODE_FAILURE|Download is starting/;
// A scan shows the name of its volume, and a page on a project names the paper only in a link.
const OTHER_NAME = ["archive.org", "markmark.net"];

const at = (file) => fileURLToPath(new URL(`../${file}`, import.meta.url));
const { module } = await runnerImport(at("src/data/sources.ts"), { resolve: { alias: { "@": at("src") } } });

const asked = process.argv.slice(2);
const unknown = asked.filter((id) => !Object.hasOwn(module.sources, id));
if (unknown.length > 0) {
  console.error(`No term named ${unknown.join(", ")}.`);
  process.exit(1);
}
const jobs = Object.entries(module.sources)
  .filter(([id]) => asked.length === 0 || asked.includes(id))
  .flatMap(([id, list]) => list.map((source) => ({ id, ...source })));

const flat = (string) =>
  string.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const text = (html) => flat(html.replace(/<[^>]*>|&[a-z0-9#]+;/gi, " "));
const solid = (words) => words.replaceAll(" ", "");
const READABLE = /html|json|^text\/|^$/i;
const HIDDEN = /<!--[^]*?-->|<(script|style|svg)\b[^]*?<\/\1>/gi;
const LINKS = /<a\b[^>]*>[^]*?<\/a>/gi;
const TITLES = /<(title|h1)\b[^>]*>[^]*?<\/\1>/gi;
const HEADS = /<(title|h1|h2)\b[^>]*>[^]*?<\/\1>|<meta\b[^>]*\b(?:og:title|citation_title)\b[^>]*>/gi;
const MISSING = /\b404\b|not (be )?found|not exist|no longer (exists|available)/;

function remarks(title, href, { end, page }) {
  const [from, to] = [new URL(href), new URL(end)];
  const notes = [];
  // A move within one site is that site's own business, unless it only drops the reader at the door.
  if (from.hostname !== to.hostname) notes.push(`now leads to ${end}`);
  else if (to.pathname === "/" && from.pathname !== "/") notes.push("now leads to the home page");
  if (page === null) return notes;

  const wanted = flat(title);
  const shown = page.replace(HIDDEN, " ");
  const parts = (kind) => (shown.match(kind) ?? []).map((part) => text(part.replace(/\bcontent=/i, ">")));
  const missing = parts(TITLES).find((head) => MISSING.test(head) && !MISSING.test(wanted));
  const named =
    OTHER_NAME.includes(from.hostname) ||
    // Some headings hold every letter in a tag of its own, which leaves spaces in the words.
    parts(HEADS).some((head) => solid(head).includes(solid(wanted))) ||
    // A menu names the other pages of its site, so a title in a link says nothing about this page.
    ` ${text(shown.replace(LINKS, " "))} `.includes(` ${wanted} `);
  if (missing) notes.push(`says "${missing}"`);
  else if (!named) notes.push(`no longer shows the title "${title}"`);
  return notes;
}

async function plainly(href) {
  const answer = await fetch(href, {
    // Without a language, some sites pick one by where the request comes from, and translate the title.
    headers: { "user-agent": AGENT, accept: ACCEPT, "accept-language": "en-US,en;q=0.9" },
    signal: AbortSignal.timeout(25_000),
  });
  const page = READABLE.test(answer.headers.get("content-type") ?? "") ? await answer.text() : null;
  if (page === null) await answer.body?.cancel();
  return { status: answer.status, end: answer.url, page };
}

function within(seconds, work) {
  let timer;
  const late = new Promise((_, fail) => {
    timer = setTimeout(() => fail(new Error(`no answer in ${seconds} seconds`)), seconds * 1000);
  });
  return Promise.race([work, late]).finally(() => clearTimeout(timer));
}

// The promise is kept, not the browser: six addresses ask for Chrome before the first one has it.
let chrome;
async function withChrome(href) {
  // The sandbox also takes Chrome down with a run that is killed. Without it, a page can go on for hours.
  chrome ??= chromium.launch({ channel: "chrome", headless: true, chromiumSandbox: true });
  const context = await (await chrome).newContext({ acceptDownloads: false, locale: "en-US" });
  const read = async () => {
    const tab = await context.newPage();
    let answer;
    tab.on("response", (given) => {
      if (given.request().isNavigationRequest() && given.frame() === tab.mainFrame()) answer = given;
    });
    try {
      await tab.goto(href, { waitUntil: "domcontentloaded", timeout: 30_000 });
      await tab.waitForTimeout(1500);
      const page = READABLE.test(answer.headers()["content-type"] ?? "") ? await tab.content() : null;
      return { status: answer.status(), end: tab.url(), page };
    } catch (error) {
      // Chrome shows no error that comes without a page, and no download. It was still given an answer.
      if (!answer || (answer.status() < 400 && !UNSHOWN.test(error.message))) throw error;
      return { status: answer.status(), end: answer.url(), page: null };
    }
  };
  try {
    // A page whose script never lets go would hold content() for ever.
    return await within(45, read());
  } finally {
    await within(10, context.close()).catch(() => {});
  }
}

async function attempt(ask, title, href) {
  try {
    const seen = await ask(href);
    return { status: seen.status, notes: seen.status < 400 ? remarks(title, href, seen) : null };
  } catch (error) {
    return { why: error.cause?.code ?? error.message.split("\n")[0] };
  }
}

async function look({ id, title, href }) {
  const plain = await attempt(plainly, title, href);
  if (plain.notes?.length === 0) return { id, href, notes: [] };
  // Some sites turn a script away, and some build the page in the browser, so Chrome has the last word.
  const full = await attempt(withChrome, title, href);
  const notes = full.notes ?? plain.notes;
  if (notes) return { id, href, notes };
  if (full.status) return { id, href, [GONE.includes(full.status) ? "gone" : "shut"]: `answers ${full.status}` };
  // A script's "not found" proves nothing while Chrome could not ask, so that is no dead link yet.
  const both = `answers ${plain.status} to a script, and Chrome did not get through: ${full.why}`;
  if (plain.status) return { id, href, shut: both };
  const unknown = [plain, full].every(({ why }) => NO_SUCH_SITE.test(why));
  const verdict = unknown ? { gone: "is on a site whose name is not found" } : { shut: `${plain.why}, ${full.why}` };
  return { id, href, silent: true, ...verdict };
}

const results = [];
const waiting = [...jobs];
await Promise.all(
  Array.from({ length: AT_ONCE }, async () => {
    for (let job = waiting.shift(); job; job = waiting.shift()) results.push(await look(job));
  }),
);

function report() {
  if (results.length > 0 && results.every((result) => result.silent)) {
    const none =
      results.length === 1 ? "The address did not answer" : `None of ${results.length} addresses answered`;
    console.error(`${none}, so this run says nothing about the sources. Is this computer online?`);
    const [{ id, href, gone, shut }] = results;
    console.error(`       ${id}: ${href} ${gone ?? shut}`);
    return 2;
  }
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
  return gone.length > 0 ? 1 : 0;
}

process.exitCode = report();
// Chrome clears its profile folder as it closes, which can take over a minute on a busy computer.
if (chrome) await within(90, chrome.then((browser) => browser.close())).catch(() => {});
// Leaving at once can crash Node on Windows while a Chrome that failed to start is still being cleared away.
setTimeout(() => process.exit(), 5_000).unref();
