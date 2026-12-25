import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({
    viewport: { width: 1280, height: 760 },
    deviceScaleFactor: 0.62,
  });
  p.on("pageerror", console.log);
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text());
  });
  await p.goto("http://127.0.0.1:5174/");
  const wait = (ms) => p.waitForTimeout(ms);
  const snap = (i) =>
    p.screenshot({ path: "checkroute" + i + ".jpg", quality: 88 });
  await wait(1300);
  await p.mouse.move(450, 410);
  for (let i = 1; i < 11; i++) {
    await p.mouse.wheel(0, 760);
    if (i === 4 || i === 6) {
      await wait(405);
      await snap("mid" + i);
    }
    await wait(1110);
    const y = await p.evaluate(() => Math.round(scrollY / innerHeight));
    console.log(i, y, await p.locator(".current section h3").allTextContents());
    if (i >= 3 && i <= 8) await snap(i);
    assert.equal(y, i);
  }
  await p.mouse.wheel(0, -760);
  await wait(1250);
  assert.equal(await p.evaluate(() => scrollY / innerHeight), 9);
  await p.locator("nav button").nth(3).click();
  await wait(2650);
  console.log(await p.evaluate(() => scrollY / innerHeight));
  await p.setViewportSize({ width: 390, height: 776 });
  await p.evaluate(() => scrollTo(0, innerHeight * 7));
  await wait(2350);
  await snap("mobile");
} finally {
  await b.close();
}

