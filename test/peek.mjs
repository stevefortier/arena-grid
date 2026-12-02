import puppeteer from "puppeteer-core";
const url = process.argv[2];
const times = (process.argv[3] || "1,4,8,12").split(",").map(Number);
const browser = await puppeteer.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: "new", args: ["--mute-audio", "--autoplay-policy=no-user-gesture-required"],
});
const page = await browser.newPage();
await page.setViewport({ width: 854, height: 480 });
await page.setContent(`<body style="margin:0"><video id=v src="${url}" muted style="width:854px;height:480px;object-fit:fill"></video></body>`);
await page.waitForFunction("document.getElementById('v').readyState >= 2", { timeout: 30000 });
for (const t of times) {
  await page.evaluate(t => { const v = document.getElementById("v"); v.currentTime = t; }, t);
  await page.waitForFunction("document.getElementById('v').seeked !== false && document.getElementById('v').readyState >= 2");
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: process.env.OUT + "/clip_t" + t + ".png" });
  console.log("captured t=" + t);
}
const dur = await page.evaluate("document.getElementById('v').duration");
console.log("duration", dur);
await browser.close();
