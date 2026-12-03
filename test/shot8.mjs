import puppeteer from "puppeteer-core";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";
const here = dirname(fileURLToPath(import.meta.url));
const browser = await puppeteer.launch({
  protocolTimeout: 1800000,
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: "new",
  args: ["--mute-audio", "--autoplay-policy=no-user-gesture-required", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--window-size=" + (process.env.VP || "960,540")],
});
const page = await browser.newPage();
const [vw, vh] = (process.env.VP || '960,540').split(',').map(Number); await page.setViewport({ width: vw, height: vh });
page.on("console", m => { const t = m.text(); if (t.includes("S8") || t.includes("[arena]")) console.log("  ·", t); });
await page.goto("file://" + resolve(here, "..", "index.html") + "?s8=" + (process.env.ENV8 || "pitch") + "&cam=" + (process.env.CAM8 || "orbit") + (process.env.TWINS ? "&twins=1" : "") + (process.env.N8 ? "&n=" + process.env.N8 : "") + (process.env.DUP ? "&dup=1" : "") + (process.env.TIGHT ? "&tight=1" : ""), { waitUntil: "load" });
for (let i = 0; i < 4; i++) {
  await new Promise(r => setTimeout(r, 6500));
  await page.screenshot({ path: process.env.OUT + `/s8_${i}.png` });
  console.log("shot", i);
}
await browser.close();
