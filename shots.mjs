import { chromium } from "playwright";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const p = await browser.newPage({
  viewport: { width: 1270, height: 760 },
  deviceScaleFactor: 0.65,
});
p.on("pageerror", console.log);
await p.goto("http://127.0.0.1:5174/");
const shot = async (id, delay = 3050) => {
  await p.waitForTimeout(delay);
  await p.screenshot({ path: "check" + id + ".jpg", quality: 90 });
};
await shot("early", 750);
await shot("late", 2400);
for (let i of [1, 2, 3, 6]) {
  await p.evaluate((i) => scrollTo(0, innerHeight * [0,1,2,3,8,9,10][i]), i);
  await shot("d" + i);
  if (i === 3) {
    await p.locator(".current .lab").click();
    await shot("plan");
  }
  if (i === 6) await shot("wide", 2600);
}
await p.setViewportSize({ width: 360, height: 595 });
for (let i of [0, 1, 2, 3, 6]) {
  await p.evaluate((i) => scrollTo(0, innerHeight * [0,1,2,3,8,9,10][i]), i);
  await shot("m" + i);
}
await browser.close();


