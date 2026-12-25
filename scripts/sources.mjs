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
// Without a language, some sites pick one by where the request comes from, and the title is then translated.
const ACCEPT = "text/html,application/xhtml+xml,application/pdf;q=0.9,*/*;q=0.8";
const AT_ONCE = 6;
const GONE = [404, 410];
const NO_SUCH_SITE = /ENOTFOUND|ERR_NAME_NOT_RESOLVED/;
const UNSHOWN = /ERR_HTTP_RESPONSE_CODE_FAILURE|Download is starting/;
// A scanned volume shows its own name, not the name of a paper inside it.
const SCANS = ["archive.org"];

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

// The words of a title that say what it is about.
const words = (text) => new Set(text.toLowerCase().match(/[a-z]{4,}/g) ?? []);
const text = (html) => html.replace(/<(script|style)\b[^]*?<\/\1>/gi, " ").replace(/<[^>]*>|&[a-z0-9#]+;/gi, " ");
const flat = (string) => string.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const HEADS = /<(title|h1|h2)\b[^>]*>[^]*?<\/\1>|<meta\b[^>]*\b(?:og:title|citation_title)\b[^>]*>/gi;

// A page names a work in its title or a heading, or holds the whole title somewhere in its text.
// Loose words anywhere will not do: half of all sites' home pages pass that for any page of theirs.
function names(page, title) {
  const heads = (page.match(HEADS) ?? []).map((part) => text(part.replace(/\bcontent=/i, ">"))).join(" ");
  const wanted = [...words(title)];
  const found = words(heads);
  if (wanted.length > 0 && wanted.filter((word) => found.has(word)).length * 2 >= wanted.length) return true;
  // One loose word stands in many a menu. Only a title of several words, or one too short to tell, counts there.
  const whole = flat(title);
  return (wanted.length === 0 || whole.includes(" ")) && flat(text(page)).includes(whole);
}

async function plainly(href) {
  const answer = await fetch(href, {
    headers: { "user-agent": AGENT, accept: ACCEPT, "accept-language": "en-US,en;q=0.9" },
    signal: AbortSignal.timeout(25_000),
  });
  const page = /html/.test(answer.headers.get("content-type") ?? "") ? await answer.text() : null;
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
  chrome ??= chromium.launch({ channel: "chrome", headless: true });
  const context = await (await chrome).newContext({ acceptDownloads: false, locale: "en-US" });
  const read = async () => {
    const tab = await context.newPage();
    let status;
    tab.on("response", (answer) => {
      if (answer.request().isNavigationRequest() && answer.frame() === tab.mainFrame()) status = answer.status();
    });
    try {
      const answer = await tab.goto(href, { waitUntil: "domcontentloaded", timeout: 30_000 });
      await tab.waitForTimeout(1500);
      return { status: answer.status(), end: tab.url(), page: await tab.content() };
    } catch (error) {
      // Chrome shows no error that comes without a page, and no download. It was still given an answer.
      if (status === undefined || !UNSHOWN.test(error.message)) throw error;
      return { status, end: href, page: null };
    }
  };
  try {
    // A page whose script never lets go would hold content() for ever.
    return await within(45, read());
  } finally {
    await within(10, context.close()).catch(() => {});
  }
}

async function look({ id, title, href }) {
  let seen;
  let plain;
  try {
    seen = await plainly(href);
  } catch (error) {
    plain = error.cause?.code ?? error.message;
  }
  // Some sites answer a script with "not found" and a browser with the page.
  if (!seen || seen.status >= 400) {
    try {
      seen = await withChrome(href);
    } catch (error) {
      const chromeSays = error.message.split("\n")[0];
      // A script's "not found" proves nothing while Chrome could not ask, so that is no dead link yet.
      const both = `answers ${seen?.status} to a script, and Chrome did not get through: ${chromeSays}`;
      if (seen) return { id, href, shut: both };
      const why = `${plain}, ${chromeSays}`;
      const verdict = NO_SUCH_SITE.test(why) ? { gone: "is on a site whose name is not found" } : { shut: why };
      return { id, href, silent: true, ...verdict };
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
if (chrome) await within(15, chrome.then((browser) => browser.close())).catch(() => {});

// The run ends by itself when nothing is left open. Leaving at once can crash Node on Windows
// while a Chrome that failed to start is still being cleared away, so that is only the last resort.
function end(code) {
  process.exitCode = code;
  setTimeout(() => process.exit(code), 5_000).unref();
}

function report() {
  if (results.length > 0 && results.every((result) => result.silent)) {
    const none =
      results.length === 1 ? "The address did not answer" : `None of ${results.length} addresses answered`;
    console.error(`${none}, so this run says nothing about the sources. Is this computer online?`);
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

end(report());
