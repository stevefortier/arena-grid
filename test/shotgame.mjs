import puppeteer from "puppeteer-core";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";
const here = dirname(fileURLToPath(import.meta.url));
const browser = await puppeteer.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: "new",
  args: ["--mute-audio", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--window-size=1280,720"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 720 });
page.on("console", m => { const t = m.text(); if (t.includes("[arena]")) console.log("  ·", t); });
await page.goto("file://" + resolve(here, "..", "index.html"), { waitUntil: "load" });
await page.click("#startBtn");
for (let i = 0; i < 3; i++) {
  await new Promise(r => setTimeout(r, 5000));
  await page.screenshot({ path: process.env.OUT + `/game3d_${i}.png` });
  console.log("shot", i);
}
await browser.close();
