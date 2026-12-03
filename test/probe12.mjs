import puppeteer from "puppeteer-core";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";
const here = "/Users/stevefortier/Workspaces/tiles/test";
const browser = await puppeteer.launch({
  protocolTimeout: 1800000,
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: "new",
  args: ["--mute-audio", "--autoplay-policy=no-user-gesture-required", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--window-size=1280,720"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 720 });
page.on("console", m => console.log("  ·", m.text().slice(0, 220)));
page.on("pageerror", e => console.log("  ! pageerror:", String(e).slice(0, 400)));
page.on("error", e => console.log("  !! TAB CRASHED:", String(e).slice(0, 200)));
await page.goto("file://" + resolve(here, "..", "index.html") + "?s12=8&bound=6" + (process.env.MODELS ? "&models=1" : ""), { waitUntil: "load" });
const OUT = process.env.OUT || "/tmp";
let done = false;
const shots = (async () => {
  for (let i = 0; i < 16 && !done; i++) {
    await new Promise(r => setTimeout(r, 3000));
    try { await page.screenshot({ path: `${OUT}/s12_${String(i).padStart(2, "0")}.png` }); } catch (e) {}
  }
})();
try {
  await page.waitForFunction("window.__selftest !== undefined", { timeout: 180000 });
  console.log("RESULT:", JSON.stringify(await page.evaluate("window.__selftest")));
} catch (e) { console.log("DID NOT FINISH:", e.message.slice(0, 200)); }
done = true;
await shots;
await browser.close();
