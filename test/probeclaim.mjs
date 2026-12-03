// End-to-end CLAIM FLOW probe: open the crowd world sim, start AR,
// click 🎯, then tap each visible person box — verify the roster grows
// and every tap binds a person-track (pid) to a distinct athlete.
import puppeteer from "puppeteer-core";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";
const here = dirname(fileURLToPath(import.meta.url));
const browser = await puppeteer.launch({
  protocolTimeout: 1800000,
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: "new",
  args: ["--mute-audio", "--autoplay-policy=no-user-gesture-required", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--window-size=1280,720"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 720 });
page.on("console", m => { const t = m.text(); if (t.includes("[claimtest]")) console.log("  ·", t); });
page.on("pageerror", e => console.log("  ! pageerror:", String(e && e.stack || e).slice(0, 600)));
await page.goto("file://" + resolve(here, "..", "index.html") + "?world=pitch&cam=host&n=6", { waitUntil: "load" });
await new Promise(r => setTimeout(r, 12000)); // world + lock warmup
// place the quad reasonably: it auto-inits; press START to leave calibration
await page.evaluate(() => { const b = document.getElementById("arStart"); if (b) b.click(); });
await new Promise(r => setTimeout(r, 3000));
const res = await page.evaluate(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const T = window.__claimTest;
  if (!T) return { err: "no hook" };
  return await T();
});
console.log("RESULT:", JSON.stringify(res));
if (process.env.OUT) { await new Promise(r => setTimeout(r, 1500)); await page.screenshot({ path: process.env.OUT + "/claimed.png" }); }
await browser.close();
process.exit(res && res.pass ? 0 : 1);
