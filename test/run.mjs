// Headless CV self-test driver: real time, real network, software WebGL.
// Usage: node run.mjs   (or ./run.sh)   — exit 0 iff all scenarios pass.
import puppeteer from "puppeteer-core";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";

const here = dirname(fileURLToPath(import.meta.url));
const page_url = "file://" + resolve(here, "..", "index.html") + "?selftest";
const chrome = process.env.CHROME ||
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

// explicit temp profile so we can guarantee cleanup (repeated headless
// runs otherwise accumulate gigabytes of orphaned Chrome profiles)
import { mkdtempSync, rmSync } from "fs";
import { tmpdir } from "os";
const profileDir = mkdtempSync(resolve(tmpdir(), "arena-selftest-"));
const browser = await puppeteer.launch({
  protocolTimeout: 1800000,
  executablePath: chrome,
  headless: "new",
  userDataDir: profileDir,
  args: ["--mute-audio", "--autoplay-policy=no-user-gesture-required",
         "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--window-size=1280,720"],
});
const cleanup = () => { try { rmSync(profileDir, { recursive: true, force: true }); } catch (e) {} };
process.on("exit", cleanup);
const page = await browser.newPage();
await page.evaluateOnNewDocument(() => {
  window.addEventListener("unhandledrejection", e =>
    console.log("[selftest] UNHANDLED", String(e.reason && e.reason.stack || e.reason).slice(0, 400)));
});
await page.setViewport({ width: 1280, height: 720 });
const t0 = Date.now();
page.on("console", m => {
  const t = m.text();
  if (t.includes("[selftest]") || t.includes("[arena]") || t.includes("[est-") || t.includes("[lost-") || t.includes("[reloc]"))
    console.log(`  · ${((Date.now() - t0) / 1000).toFixed(0)}s`, t);
});
page.on("pageerror", e => console.log("  ! pageerror:", String(e).slice(0, 300)));
page.on("error", e => console.log("  !! TAB CRASHED:", String(e).slice(0, 200)));
await page.goto(page_url, { waitUntil: "load" });

let results = null;
try {
  await page.waitForFunction("window.__selftest !== undefined", { timeout: 1200000 });
  results = await page.evaluate("window.__selftest");
} catch (e) {
  console.error("suite did not finish:", e.message);
}
await browser.close();

if (!results) process.exit(2);
let fail = 0;
for (const r of results) {
  console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.name}`);
  console.log(`      ${r.detail}`);
  if (!r.pass) fail++;
}
console.log(fail === 0 ? "— ALL PASS" : `— ${fail} FAILURE(S)`);
process.exit(fail === 0 ? 0 : 1);
