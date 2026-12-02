import puppeteer from "puppeteer-core";
const browser = await puppeteer.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: "new", args: ["--mute-audio", "--autoplay-policy=no-user-gesture-required", "--use-angle=swiftshader"],
});
const page = await browser.newPage();
page.on("console", m => console.log("  ·", m.text()));
await page.setContent(`<video id=v crossorigin=anonymous muted src="https://upload.wikimedia.org/wikipedia/commons/transcoded/e/e1/Liga_FUTVE_Futsal_Fem_2026_-_Tigres_Futsal_Club_vs_UDC_La_Castellana.webm/Liga_FUTVE_Futsal_Fem_2026_-_Tigres_Futsal_Club_vs_UDC_La_Castellana.webm.480p.vp9.webm"></video>
<script src="https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4/dist/tf.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@tensorflow-models/pose-detection@2/dist/pose-detection.min.js"></script>`);
await page.evaluate(async () => {
  await tf.ready();
  window.det = await poseDetection.createDetector(poseDetection.SupportedModels.MoveNet,
    { modelType: poseDetection.movenet.modelType.MULTIPOSE_LIGHTNING });
  console.log("model ready");
});
for (const t of [1505, 1510, 1515, 1519, 2950, 3000]) {
  await page.evaluate(async (t) => {
    const v = document.getElementById("v");
    v.currentTime = t;
    await new Promise(r => v.addEventListener("seeked", r, { once: true }));
    await new Promise(r => setTimeout(r, 400));
    const poses = await det.estimatePoses(v);
    const rows = poses.map(p => {
      const ks = p.keypoints.filter(k => [5,6,11,12].includes(p.keypoints.indexOf(k)) && k.score > 0.2);
      const torso = p.keypoints.filter((k, i) => [5,6,11,12].includes(i) && k.score > 0.2);
      const n = torso.length;
      const ax = n ? torso.reduce((s,k)=>s+k.x,0)/n : 0, ay = n ? torso.reduce((s,k)=>s+k.y,0)/n : 0;
      return `score ${(p.score||0).toFixed(2)} torso ${n} @ (${(ax/v.videoWidth).toFixed(2)},${(ay/v.videoHeight).toFixed(2)})`;
    });
    console.log(`t=${t}: ${poses.length} poses | ${rows.join(" | ")}`);
  }, t);
}
await browser.close();
