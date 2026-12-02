// Headless CV self-test driver: real time, real network, software WebGL.
// Usage: node run.mjs   (or ./run.sh)   — exit 0 iff all scenarios pass.
import puppeteer from "puppeteer-core";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";

const here = dirname(fileURLToPath(import.meta.url));
const page_url = "file://" + resolve(here, "..", "index.html") + "?selftest";
const chrome = process.env.CHROME ||
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: "new",
  args: ["--mute-audio", "--autoplay-policy=no-user-gesture-required",
         "--use-angle=swiftshader", "--window-size=1280,720"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 720 });
page.on("console", m => {
  const t = m.text();
  if (t.includes("[selftest]") || t.includes("[arena]")) console.log("  ·", t);
});
await page.goto(page_url, { waitUntil: "load" });

let results = null;
try {
  await page.waitForFunction("window.__selftest !== undefined", { timeout: 240000 });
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
