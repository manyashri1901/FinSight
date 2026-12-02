// Takes the screenshots shown on the landing page, from the real app with the
// demo account. Nothing is mocked.
//
// Run the API and the frontend first (for example `npm run dev` here and
// `uvicorn app.main:app` in backend/), then:
//
//   node scripts/landing-screenshots.mjs
//
// Optional: BASE_URL (default http://localhost:3000) and CHROME_PATH.
// The images are written to public/screenshots, with their sizes in sizes.json.

import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "screenshots");
const PORT = 9223;
const SCALE = 2; // sharp on high-density screens

const CHROME = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((candidate) => candidate && existsSync(candidate));

if (!CHROME) {
  console.error("Chrome not found. Set CHROME_PATH.");
  process.exit(1);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function until(check, what, ms = 20000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try {
      const value = await check();
      if (value) return value;
    } catch {
      // not ready yet
    }
    await sleep(200);
  }
  throw new Error(`Timed out waiting for ${what}`);
}

// ---------------------------------------------------------------- browser

const profile = mkdtempSync(path.join(tmpdir(), "finsight-shots-"));
const chrome = spawn(
  CHROME,
  ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
   "--no-first-run", "--disable-gpu", "--hide-scrollbars", "about:blank"],
  { stdio: "ignore" }
);

const target = await until(
  async () => (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === "page"),
  "Chrome"
);
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve) => (socket.onopen = resolve));

let nextId = 0;
const pending = new Map();
socket.onmessage = (message) => {
  const data = JSON.parse(message.data);
  pending.get(data.id)?.(data);
  pending.delete(data.id);
};
const send = (method, params = {}) =>
  new Promise((resolve) => {
    pending.set(++nextId, resolve);
    socket.send(JSON.stringify({ id: nextId, method, params }));
  });
const run = async (expression) =>
  (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result?.result?.value;

const viewport = (width, height, mobile) =>
  send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: SCALE, mobile });

const goto = async (route) => {
  await send("Page.navigate", { url: BASE_URL + route });
  await sleep(1500);
};

const clickText = (text) =>
  run(`(() => { const el = [...document.querySelectorAll('a,button')].find(e => e.innerText.trim() === ${JSON.stringify(text)} && e.offsetParent); if (!el) return false; el.click(); return true; })()`);

// ---------------------------------------------------------------- output

mkdirSync(OUT, { recursive: true });
const sizes = {};

/** Pixel size of a WebP file, read from its header. */
function webpSize(bytes) {
  const kind = bytes.toString("ascii", 12, 16);
  if (kind === "VP8 ") return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff];
  if (kind === "VP8X") return [bytes.readUIntLE(24, 3) + 1, bytes.readUIntLE(27, 3) + 1];
  if (kind === "VP8L") {
    const bits = bytes.readUInt32LE(21);
    return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
  }
  throw new Error(`Unknown WebP type ${kind}`);
}

async function save(name, clip) {
  const result = await send("Page.captureScreenshot", {
    format: "webp",
    quality: 88,
    captureBeyondViewport: Boolean(clip),
    ...(clip ? { clip: { ...clip, scale: 1 } } : {}),
  });
  const bytes = Buffer.from(result.result.data, "base64");
  writeFileSync(path.join(OUT, `${name}.webp`), bytes);
  const [width, height] = webpSize(bytes);
  sizes[name] = { width, height };
  console.log(`${name}.webp  ${width}x${height}  ${Math.round(bytes.length / 1024)} KB`);
}

/** The bounding box of an element, in page coordinates. */
async function boxOf(selectorScript) {
  return run(`(() => { const el = ${selectorScript}; if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height }; })()`);
}

/** A card's box, cut off just below its last row of content. */
async function contentBoxOf(selectorScript) {
  return run(`(() => { const el = ${selectorScript}; if (!el) return null; const r = el.getBoundingClientRect(); const rows = el.querySelectorAll('li'); const last = rows[rows.length - 1]; const bottom = last ? last.getBoundingClientRect().bottom + 16 : r.bottom; return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: Math.min(r.height, bottom - r.top) }; })()`);
}

const cardTitled = (title) =>
  `[...document.querySelectorAll('.card')].find(c => c.querySelector('h2')?.innerText.trim() === ${JSON.stringify(title)})`;

try {
  await send("Page.enable");
  await send("Runtime.enable");

  // Sign in to the demo, the way a visitor does
  await viewport(1280, 800, false);
  await goto("/");
  await until(() => clickText("Try demo account"), "the demo button");
  await until(async () => (await run("location.pathname")) === "/dashboard", "the dashboard");
  await until(() => run("document.body.innerText.includes('Latest transactions') && !document.body.innerText.includes('Loading')"), "the overview");
  await sleep(800);

  await save("hero-desktop");
  await save("feature-insights", await contentBoxOf(cardTitled("Insights")));

  // Navigate with the sidebar, so the data already loaded is reused
  await until(() => run("(() => { const a = [...document.querySelectorAll('nav a')].find(a => a.getAttribute('aria-label') === 'Categories'); if (!a) return false; a.click(); return true; })()"), "the Categories link");
  await until(() => run("document.body.innerText.includes('Spending by category')"), "the Categories page");
  // The first month in the list is the current one, which has barely started.
  // Use the last complete month, so the chart shows a full picture.
  await run(`(() => { const s = document.querySelector('select[name=month]'); s.value = s.options[1].value; s.dispatchEvent(new Event('change', { bubbles: true })); })()`);
  await sleep(1000);
  await save("feature-categories", await boxOf(cardTitled("Spending by category")));

  await until(() => run("(() => { const a = [...document.querySelectorAll('nav a')].find(a => a.getAttribute('aria-label') === 'Charts'); if (!a) return false; a.click(); return true; })()"), "the Charts link");
  await until(() => run("document.body.innerText.includes('Balance over time')"), "the Charts page");
  await sleep(1200);
  await save("feature-charts", await boxOf("document.querySelector('main .grid')"));

  // The same three views at phone width, so each is readable on a phone
  await viewport(390, 844, true);
  await goto("/dashboard");
  await until(() => run("document.body.innerText.includes('Latest transactions')"), "the phone overview");
  await sleep(800);
  await save("hero-phone");
  await save("feature-insights-phone", await contentBoxOf(cardTitled("Insights")));

  await goto("/dashboard/categories");
  await until(() => run("document.body.innerText.includes('Spending by category')"), "the phone Categories page");
  await run(`(() => { const s = document.querySelector('select[name=month]'); s.value = s.options[1].value; s.dispatchEvent(new Event('change', { bubbles: true })); })()`);
  await sleep(1000);
  // Only the top of the card: the donut and the largest categories
  const categoriesBox = await boxOf(cardTitled("Spending by category"));
  await save("feature-categories-phone", { ...categoriesBox, height: Math.min(categoriesBox.height, 780) });

  await goto("/dashboard/charts");
  await until(() => run("document.body.innerText.includes('Balance over time')"), "the phone Charts page");
  await sleep(1200);
  await save("feature-charts-phone", await boxOf("document.querySelector('main .grid')"));

  writeFileSync(path.join(OUT, "sizes.json"), JSON.stringify(sizes, null, 2) + "\n");
  console.log("Wrote sizes.json");
} finally {
  socket.close();
  const exited = new Promise((resolve) => chrome.once("exit", resolve));
  chrome.kill();
  await Promise.race([exited, sleep(5000)]);
  try {
    // Chrome can hold its files for a moment after it exits (Windows)
    rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
  } catch {
    // A leftover folder in the temp directory is harmless
  }
}
process.exit(0);
