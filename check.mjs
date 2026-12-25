import { chromium } from "playwright";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const p = await browser.newPage({ viewport: { width: 1280, height: 800 } });
p.on("pageerror", console.log);
p.on("console", (m) => {
  if (m.type() === "error") console.log(m.text());
});
await p.goto("http://127.0.0.1:5174");
await p.waitForTimeout(1700);
for (let i of process.argv.slice(2)) {
  if (+i >= 7) await p.setViewportSize({ width: 390, height: 844 });
  await p.evaluate((i) => scrollTo(0, innerHeight * [0,1,2,3,8,9,10][i % 7]), +i);
  await p.waitForTimeout(3050);
  await p.screenshot({ path: "check" + i + ".jpg", quality: 85 });
}
await browser.close();

