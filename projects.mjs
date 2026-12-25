import { chromium } from "playwright";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 0.65,
  });
  p.on("pageerror", console.log);
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text());
  });
  await p.goto("http://127.0.0.1:5174");
  await p.waitForTimeout(650);
  for (let m of ["desk", "phone"]) {
    if (m === "phone") await p.setViewportSize({ width: 375, height: 690 });
    await p.evaluate(() => scrollTo(0, innerHeight * 3));
    await p.waitForSelector(".lab");
    for (let i = 0; i < 6; i++) {
      if (i === 5) await p.evaluate(() => scrollTo(0, innerHeight * 9));
      else await p.locator(".current .tabs button").nth(i).click();
      await p.waitForTimeout(1380);
      await p.screenshot({ path: "check" + m + i + ".jpg", quality: 90 });
    }
  }
} finally {
  await b.close();
}


