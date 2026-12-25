import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 0.6,
  });
  p.on("pageerror", console.log);
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text());
  });
  await p.goto("http://127.0.0.1:5174");
  const wait = (n) => p.waitForTimeout(n);
  await wait(1100);
  const snap = (id) =>
    p.screenshot({ path: "checkride" + id + ".jpg", quality: 90 });
  await snap(0);
  await p.mouse.wheel(0, 400);
  await wait(400);
  await snap("half");
  assert.equal(await p.evaluate(() => scrollY), 400);
  for (const i of [1, 2, 3, 3.5, 4, 5, 6, 7, 8, 9, 10]) {
    await p.evaluate((i) => scrollTo(0, i * innerHeight), i);
    await wait(300);
    await snap(i);
  }
  await p.setViewportSize({ width: 390, height: 800 });
  await p.evaluate(() => scrollTo(0, 3.5 * innerHeight));
  await wait(500);
  await snap("phone");
  await p.mouse.wheel(0, -400);
  await wait(500);
  const before = await snap("still");
  await wait(5300);
  assert.ok(before.equals(await snap("later")));
  console.log("Idle match", await p.evaluate(() => scrollY));
} finally {
  await b.close();
}
