// Renders the still image of every scene (used on cards and while 3D loads). Run: npm run art
import { build } from "esbuild";
import { chromium } from "playwright-core";
import sharp from "sharp";
const { outputFiles } = await build({
  stdin: { contents: `import {createStage} from "./lib/dioramas"; window.createStage=createStage;`, resolveDir: process.cwd(), loader: "ts" },
  bundle: true, write: false, format: "iife",
});
const browser = await chromium.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", args: ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage();
page.on("console", (m) => m.type() === "error" && console.log(m.text()));
page.on("pageerror", (e) => console.log(String(e)));
await page.setContent("<canvas id=c></canvas>");
await page.addScriptTag({ content: outputFiles[0].text });
const times = { "rob-run": 4, "rust-one": 3, "rust-two": 0, wardogs: 1, fortnite: 2, reported: 3 };
const jobs = Object.entries(times).flatMap(([slug, t]) => [[slug, t, false], [slug, 3, true]]); // sunset set is for the homepage
for (const [slug, t, home] of jobs) {
  const url = await page.evaluate(([slug, t]) => {
    const c = document.getElementById("c");
    window.s ??= window.createStage(c, { preserve: true });
    window.s.show(slug); window.s.light(t); window.s.size(1500, 1200, 1); window.s.draw();
    return c.toDataURL("image/png");
  }, [slug, t]);
  const png = Buffer.from(url.split(",")[1], "base64");
  if (home) { await sharp(png).webp({ quality: 88, alphaQuality: 90 }).toFile(`public/art/home/${slug}.webp`); continue; }
  await sharp(png).webp({ quality: 88, alphaQuality: 90 }).toFile(`public/art/${slug}.webp`);
  // Card version: cropped close to the scene so it fills its panel
  await sharp(png).trim().resize(1000, 800, { fit: "contain", background: "#0000" }).webp({ quality: 86, alphaQuality: 90 }).toFile(`public/art/card/${slug}.webp`);
}
await browser.close();
