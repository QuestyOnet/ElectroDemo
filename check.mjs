import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { preview } from "vite";
const server = await preview({
  preview: { host: "127.0.0.1", port: 4219, strictPort: true },
});
const browser = await chromium.launch({ channel: "chrome" });
const p = await browser.newPage({
  deviceScaleFactor: 0.6,
  reducedMotion: "reduce",
});
p.setDefaultTimeout(15000);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
await p.emulateMedia({ reducedMotion: "no-preference" });
await p.goto("http://127.0.0.1:4219");
await p.waitForSelector(".frame-0 img");
await p.locator(".frame-0 img").evaluate((img) => img.decode());

assert.ok((await p.locator(".frame-0 .stars circle").count()) > 0);
await p.waitForTimeout(800);
await p.screenshot({ path: ".runtime/glow.png" });
await p.click(".post0 button");
await p.click(".post1 button");
assert.equal(await p.locator(".post button[aria-pressed=false]").count(), 2);
await p.click(".headlight");
await p.waitForTimeout(450);
assert.equal(await p.getAttribute(".headlight", "aria-pressed"), "false");
assert.equal(
  await p.locator(".beam").evaluate((el) => getComputedStyle(el).opacity),
  "0",
);
await p.screenshot({ path: ".runtime/off.png" });
await p.click(".base button:first-of-type");
await p.waitForSelector(".frame-1 img");
await p.locator(".frame-1 img").evaluate((img) => img.decode());

await p.waitForTimeout(1250);
assert.ok((await p.locator(".frame-1 .stars circle").count()) > 0);
assert.equal(
  await p.locator(".frame-1 .post button[aria-pressed=false]").count(),
  2,
);
await p.click(".frame-1 .post0 button");
await p.click(".frame-1 .post1 button");
assert.equal(
  await p.locator(".frame-1 .post button[aria-pressed=true]").count(),
  2,
);
await p.waitForTimeout(500);
await p.screenshot({ path: ".runtime/night.png" });
await p.click(".base button:last-child");
await p.waitForSelector(".headlight");
await p.locator(".headlight").press("Space");
assert.equal(await p.getAttribute(".headlight", "aria-pressed"), "true");
await p.emulateMedia({ reducedMotion: "reduce" });
await p.reload();
await p.waitForTimeout(1500);
for (const width of [1440, 900, 768, 430, 320, 390]) {
  await p.setViewportSize({ width, height: 860 });
  await p.waitForTimeout(300);
  console.log(
    width,
    await p.evaluate(() => document.documentElement.scrollWidth),
  );
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth),
    width,
  );
  await p.click(".post0 button");
  await p.click(".post1 button");
  if (width <= 850)
    assert.equal(await p.locator(".bar > .cta").isVisible(), true);
  if (width <= 740) {
    const buttons = await p.locator(".actions a").all();
    for (const link of buttons)
      assert.ok((await link.boundingBox()).height >= 56);
  }
  await p.screenshot({ path: ".runtime/" + width + ".png" });
}
await p.click(".headlight");
await p.click(".seatLink");
assert.equal(new URL(p.url()).hash, "#rates");
await p.click("header .logo");
await p.click(".base button:last-child");
await p.evaluate(() => (sessionStorage.lang = "en"));
await p.reload();
assert.equal(await p.locator("h1").innerText(), "Хватит\nкормить\nзаправки.");
assert.equal(await p.locator(".dust,figcaption").count(), 0);
assert.equal(await p.locator(".langs").count(), 0);
await p.click(".menu");
await p.click(".drawer a:last-child");
await p.click("form button.cta");
await p.selectOption("#duration", { index: 1 });
assert.equal(await p.locator("form small").count(), 2);
await p.click(".modes button:last-child");
await p.click(".modes button:first-child");
await p.selectOption("#duration", { index: 0 });
for (const [id, value] of Object.entries({
  name: "Иван Иванов",
  tel: "+79990000000",
  email: "invalid",
}))
  await p.fill("#" + id, value);
await p.click("form button.cta");
await p.waitForSelector("#emailError");
await p.fill("#email", "");
await p.waitForSelector("#durationError");
assert.equal(await p.locator("#duration option").count(), 7);
for (let index = 1; index <= 6; index++)
  await p.selectOption("#duration", { index });
assert.equal(
  await p.locator("figure img").evaluate((el) => getComputedStyle(el).filter),
  "none",
);
assert.equal(await p.locator("dd").count(), 5);
assert.equal(await p.inputValue("#duration"), "Более 1 года");
assert.equal(await p.locator("#rates #contacts").count(), 1);
assert.equal(await p.locator(".seatLink").innerText(), "");
assert.equal(await p.locator('a[href*=".pdf"]').count(), 0);
await p.fill("#months", "12");
await p.click("form button.cta");
await p.waitForSelector("#monthsError");
await p.fill("#months", "18");
assert.match(await p.innerText(".bill"), /За 5[45]\d д/);
assert.match(
  await p.innerText(".bill"),
  /600р в день, оплачивается залог 5 тысяч и первая неделя/,
);
await p.evaluate(() => {
  document.querySelector("form").requestSubmit();
  setTimeout(
    () => document.querySelector(".modes button:last-child").click(),
    50,
  );
});
await p.waitForTimeout(900);
assert.equal(await p.locator("form [role=status] p").count(), 0);
await p.click("form button.cta");
await p.waitForSelector("[role=status] p");
console.log(await p.innerText("[role=status]"));
await p.locator(".statement").scrollIntoViewIfNeeded();
await p.waitForTimeout(1000);
await p.locator(".statement").screenshot({ path: ".runtime/about.png" });

await p.locator(".partPin").first().click();
assert.match(await p.innerText(".partControls"), /Кольцевая фара/);
await p.waitForSelector(".inspection.enhanced");
assert.equal(
  await p.locator(".inspection canvas").evaluate((el) => el.width),
  1166,
);
await p.click(".partControls button:last-child");
assert.match(await p.innerText(".partControls"), /Длинное сиденье/);
await p.waitForSelector(".inspection.enhanced");
await p.keyboard.press("Escape");
assert.equal(await p.locator(".partPin:visible").count(), 4);
assert.ok(
  await p
    .locator(".partPin")
    .first()
    .evaluate((el) => el === document.activeElement),
);
await p.click(".models button:last-child");
assert.equal(await p.inputValue("#model"), "U2 Pro Demo 2");
await p.selectOption("#model", { index: 1 });
assert.equal(await p.innerText(".selectedBike"), "U2 Pro Demo 1");
await p.locator("#bikes").screenshot({ path: ".runtime/models.png" });
await p.click(".modes button:last-child");
for (const [i, total] of ["130000", "135000", "142000"].entries()) {
  await p.locator(".plan").nth(i).click();
  await p.waitForTimeout(400);
  assert.equal(await p.locator(".bill .schedule li").count(), [20, 25, 33][i]);
  assert.equal(
    (await p.innerText(".premium b")).replace(/\D/g, ""),
    ["0", "5000", "12000"][i],
  );
  assert.ok((await p.innerText(".bill")).replace(/\s/g, "").includes(total));
  assert.equal(
    await p.inputValue("#duration"),
    [
      "Быстрый · 20 недель",
      "Оптимальный · 25 недель",
      "Комфортный · 33 недели",
    ][i],
  );
}
await p.click(".bill summary");
await p.waitForTimeout(200);
assert.equal(await p.locator(".bar > .cta").isVisible(), true);
assert.equal(
  await p
    .locator(".bill ol")
    .evaluate((el) => el.scrollWidth <= el.clientWidth),
  true,
);
await p.locator(".bill").screenshot({ path: ".runtime/bill.png" });
await p.click(".bill summary");
assert.equal(await p.locator(".story,.timebar,input[type=date]").count(), 0);
await p.click("#rates .pickup button:last-child");
await p.locator("#rates input[type=range]").fill("21");
assert.equal(await p.innerText("form output"), "Через 21 день");
await p.click("form .pickup button:nth-child(2)");
assert.equal(
  await p.getAttribute("#rates .pickup button:nth-child(2)", "aria-pressed"),
  "true",
);
assert.equal(await p.locator(".faq summary").count(), 7);
await p.click(".social>button");
await p.click(".social div button:last-of-type");
assert.match(await p.innerText(".social p"), /WhatsApp/);
await p.keyboard.press("Escape");
const mobile = await browser.newPage({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
  reducedMotion: "reduce",
});
await mobile.goto("http://127.0.0.1:4219");
const session = await mobile.context().newCDPSession(mobile);
for (const [from, to, index] of [
  [275, 95, 1],
  [95, 275, 0],
]) {
  const box = await mobile.locator(".visual").boundingBox();
  const y = Math.round(box.y + box.height * 0.65);
  for (const [type, x] of [
    ["touchStart", from],
    ["touchMove", to],
    ["touchEnd", to],
  ]) {
    await session.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x, y }],
    });
  }
  await mobile.locator(".frame-" + index + " img").waitFor({ timeout: 4000 });
}
await mobile.setViewportSize({ width: 320, height: 800 });
for (const [year, days] of [
  [2026, 59],
  [2027, 60],
]) {
  await mobile.clock.setFixedTime(new Date(year + "-12-30T12:00Z"));
  await mobile.reload();
  await mobile.selectOption("#duration", { index: 1 });
  const bill = (await mobile.innerText(".bill")).replace(/\s/g, "");
  assert.ok(bill.includes("За" + days) && bill.includes(String(days * 600)));
}
await mobile.click(".modes button:last-child");
await mobile.locator(".plan").last().click();
await mobile.click(".bill summary");
assert.equal(
  await mobile.evaluate(() => document.documentElement.scrollWidth),
  320,
);
await mobile.locator("#rates").screenshot({ path: ".runtime/rates320.png" });
const retina = await browser.newPage({
  viewport: { width: 1200, height: 800 },
  deviceScaleFactor: 2,
  reducedMotion: "reduce",
});
await retina.goto("http://127.0.0.1:4219");
for (const index of [0, 1]) {
  if (index) await retina.click(".base button:last-child");
  await retina.waitForFunction(
    (i) => document.querySelector(".frame-" + i + " canvas")?.width === 2304,
    index,
  );
  const frame = retina.locator(".frame-" + index);
  assert.equal(await frame.locator("canvas").evaluate((el) => el.height), 1536);
  await frame.locator(".post0 button").click();
  await frame.locator(".post1 button").click();
}
await browser.close();
server.httpServer.close();
assert.deepEqual(errors, []);
