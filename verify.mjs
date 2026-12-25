import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({
    viewport: { width: 1366, height: 768 },
    reducedMotion: "reduce",
  });
  const errors = [];
  const links = new Set();
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  p.setDefaultTimeout(4000);
  await p.goto("http://127.0.0.1:5174/");
  const click = (s) => p.locator(s).first().click();
  for (const s of [
    ".sound",
    ".sound",
    ".figure",
    ".figure",
    ".menu",
    ".index button:nth-child(2)",
  ])
    await click(s);
  for (let i = 1; i <= 6; i++) {
    await p.waitForSelector(".current.p" + i);
    if (i === 2) {
      await click(".pip");
      await click(".pip");
    }
    for (let j = 0; j < [0, 3, 6, 5, 3, 5, 0][i]; j++) {
      if (i === 3) {
        await click(".current .tabs button:nth-child(" + (j + 1) + ")");
        await p.waitForSelector(
          ".current .tabs button.active:nth-child(" + (j + 1) + ")",
        );
        links.add(await p.locator(".current section a").getAttribute("href"));
        for (let k = 0; k < 5; k++) await click(".current .lab");
      }
      if (i === 5) await click("article button:nth-child(" + (j + 1) + ")");
      else if (i !== 3) await click(".current .action");
    }
    if (i === 5) {
      for (const link of await p
        .locator(".library a")
        .evaluateAll((list) => list.map((e) => e.href)))
        links.add(link);
      assert.equal(links.size, 12);
    }
    if (i !== 6) await click(".arrow:last-child");
  }
  assert.equal(await p.locator(".links a").count(), 4);
  assert.equal(
    (await p.request.get("http://127.0.0.1:5174/Jeeva.pdf")).status(),
    200,
  );
  await click(".scroll");
  await p.waitForSelector(".current.p0");
  await click("nav button:nth-child(3)");
  await p.waitForSelector(".current.p2");
  await p.keyboard.press("ArrowLeft");
  await p.waitForSelector(".current.p1");
  await click("nav button:nth-child(4)");
  await p.waitForSelector(".current .lab");
  const shot = () => p.locator(".current .shot").innerText();
  const initial = await shot();
  await p.waitForTimeout(4900);
  assert.equal(await shot(), initial);
  await p.emulateMedia({ reducedMotion: "no-preference" });
  await click(".current .lab");
  const before = await shot();
  await p.waitForTimeout(5100);
  assert.equal(await shot(), before);
  assert.deepEqual(errors, []);
  console.log("Passed");
} finally {
  await b.close();
}
