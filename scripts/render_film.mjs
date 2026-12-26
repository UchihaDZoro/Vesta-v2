// Render the brand film frame by frame from the dev server's /film.html.
// Usage: node scripts/render_film.mjs <outDir> [fps] [onlyTimesCommaSeparated]
import puppeteer from "puppeteer-core";
import fs from "node:fs";
import path from "node:path";

const out = process.argv[2];
const fps = Number(process.argv[3] || 30);
const only = process.argv[4] && process.argv[4] !== "-" ? process.argv[4].split(",").map(Number) : null;
const from = Number(process.argv[5] || 0);
const DURATION = Number(process.env.FILM_DURATION || 14);
const FW = Number(process.env.FILM_W || 1920), FH = Number(process.env.FILM_H || 1080);
fs.mkdirSync(out, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: "new",
  args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--hide-scrollbars"],
  defaultViewport: { width: FW, height: FH, deviceScaleFactor: 1 },
});
const page = await browser.newPage();
page.on("console", (m) => m.type() === "error" && console.log("page:", m.text()));
await page.goto(`${process.env.FILM_URL || "http://localhost:5174/film.html"}?w=${FW}&h=${FH}`, { waitUntil: "networkidle0" });
await page.waitForFunction("window.filmReady === true", { timeout: 60000 });
await page.evaluate(() => document.fonts.ready);

const times = only ?? Array.from({ length: DURATION * fps }, (_, i) => i / fps);
const t0 = Date.now();
for (let i = from; i < times.length; i++) {
  await page.evaluate((t) => window.seek(t), times[i]);
  await page.screenshot({ path: path.join(out, `f${String(i).padStart(4, "0")}.png`), clip: { x: 0, y: 0, width: FW, height: FH } });
  if (i % 30 === 0) console.log(`frame ${i}/${times.length} ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}
await browser.close();
console.log("done", times.length, "frames");
