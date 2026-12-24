import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { preview } from "vite";
const server = await preview({
  preview: { host: "127.0.0.1", port: 4219, strictPort: true },
});
const browser = await chromium.launch({ channel: "chrome" });
const baseURL = "http://127.0.0.1:4219";
const errors = [];
browser.on("context", (context) => {
  context.on("weberror", (event) => errors.push(event.error().message));
  context.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
});
const p = await browser.newPage({
  deviceScaleFactor: 0.6,
  reducedMotion: "reduce",
});
p.setDefaultTimeout(15000);
await p.emulateMedia({ reducedMotion: "no-preference" });
await p.goto(baseURL);
await p.waitForSelector(".frame-0 img");
assert.equal(await p.locator("header .logo").evaluate((el) => getComputedStyle(el).animationName), "glint");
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
  assert.equal(await p.locator("#home .gallery button:visible").count(), width <= 740 ? 0 : 2);
  assert.equal(await p.locator("#home .counter").isVisible(), width > 740);
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth),
    width,
  );
  await p.click(".post0 button");
  await p.click(".post1 button");
  if (width <= 850)
    assert.equal(await p.locator(".bar > .cta").isVisible(), width > 740);
  if (width <= 740) {
    const buttons = await p.locator(".actions a").all();
    assert.equal(buttons.length, 1);
    for (const link of buttons)
      assert.equal((await link.boundingBox()).height, 48);
  }
  await p.screenshot({ path: ".runtime/" + width + ".png" });
}
await p.click(".headlight");
await p.click(".seatLink");
assert.equal(new URL(p.url()).hash, "#rates");
await p.click("header .logo");
await p.waitForSelector("#home .visual");
await p.evaluate(() => (sessionStorage.lang = "en"));
await p.reload();
assert.equal(await p.locator("h1").innerText(), "Хватит кормить\nзаправки");
assert.equal(await p.locator(".dust").count(), 0);
assert.equal(await p.locator("#rates + #office").count(), 1);
await p.locator("#office img").scrollIntoViewIfNeeded();
await p.locator("#office img").evaluate((image) => image.decode());
assert.equal(await p.locator(".langs").count(), 0);
await p.click(".menu");
await p.click('.drawer a[href="#rates"]');
await p.click("form button.cta");
assert.equal(await p.locator("#duration, #months").count(), 0);
assert.equal(await p.locator("form small").count(), 2);
const charge = () => p.getAttribute(".charge", "aria-valuenow");
assert.equal(await charge(), "0");
await p.click(".expandFields");
await p.fill("#name", "Иван Иванов");
await p.focus("#tel");
assert.equal(await charge(), "50");
let previousCharge = 50;
assert.equal(await p.inputValue("#tel"), "+7");
assert.equal(await p.textContent("#telError"), "Введите 10 цифр номера телефона");
for (const digit of "9990000000") {
  await p.keyboard.type(digit);
  const next = Number(await charge());
  assert.ok(next > previousCharge);
  previousCharge = next;
}
assert.equal(await charge(), "100");
assert.equal(await p.inputValue("#tel"), "+7 (999) 000-00-00");
await p.keyboard.press("Backspace");
assert.ok(Number(await charge()) < 100);
await p.keyboard.type("0");
await p.fill("#comments", "Уточнить время");
await p.click(".commentTags button:first-child");
assert.equal(await p.inputValue("#comments"), "Уточнить время\nХочу тест-драйв");
for (const tag of await p.locator(".commentTags button").all()) {
  if ((await tag.getAttribute("aria-pressed")) !== "true") await tag.click();
  assert.equal(await tag.getAttribute("aria-pressed"), "true");
  await tag.click();
  assert.equal(await tag.getAttribute("aria-pressed"), "false");
  assert.equal(await p.inputValue("#comments"), "Уточнить время");
}
assert.equal(await charge(), "100");
await p.click(".modes button:last-child");
await p.click(".modes button:first-child");
assert.equal(await p.locator("#duration, #months").count(), 0);
for (const [id, value] of Object.entries({
  name: "Иван Иванов",
  tel: "+79990000000",
  email: "invalid",
}))
  await p.fill("#" + id, value);
await p.click("form button.cta");
await p.waitForSelector("#emailError");
assert.notEqual(await charge(), "100");
await p.fill("#email", "");
assert.equal(await charge(), "100");
assert.equal(await p.locator("form [role=alert]").count(), 0);
assert.equal(
  await p.locator("#bikes figure img").evaluate((el) => getComputedStyle(el).filter),
  "none",
);
assert.equal(await p.locator("dd").count(), 5);
assert.equal(await p.locator(".bikeStats dd").count(), 3);
assert.equal(await p.innerText(".modelColor"), "Оранжевый");
assert.equal(await p.locator(".statValue").count(), 5);
await p.click(".nightToggle");
assert.equal(await p.locator('.partPin[data-viewed="true"]').count(), 0);
assert.equal(await p.locator(".swipeHint").isVisible(), false);
for (const [i, file] of ["bike-side", "bike-front", "bike-rear", "bike"].entries()) {
  await p.click('[aria-label="Следующий ракурс"]');
  const image = p.locator("#bikes .inspection img");
  await image.evaluate((img) => img.decode());
  assert.ok((await image.getAttribute("src")).endsWith(file + ".webp"));
  assert.equal(await p.locator(".partPin:visible").count(), 4);
  assert.equal(await p.getAttribute(".inspection", "data-night"), "true");
  assert.equal(await p.locator(".bikeReflection").count(), 1);
  if (file !== "bike") {
    await p.locator(".partPin").first().click();
    assert.equal(await p.getAttribute(".inspection", "data-night"), "false");
    assert.equal(await p.locator(".bikeReflection").count(), 0);
    if (i === 0) assert.match(await p.innerText(".partControls"), /Бардачок U2/);
    await p.waitForSelector(".inspection.enhanced");
    await p.keyboard.press("ArrowRight");
    await p.waitForSelector(".inspection.enhanced");
    assert.match(await p.innerText(".partControls"), [/Длинное сиденье/, /Рукоятка/, /Приборная панель/][i]);
    await p.click(".inspection .overview");
    assert.equal(await p.locator(".partPin:visible").count(), 4);
  }
}
await p.click(".nightToggle");
assert.equal(await p.locator("#rates #contacts").count(), 1);
assert.equal(await p.locator(".seatLink").innerText(), "");
const charging = p.locator(".faq details").filter({ hasText: "Где заряжать аккумулятор?" });
assert.match(await charging.textContent(), /220 В/);
assert.equal(await charging.locator('a[href$=".pdf#page=8"]').count(), 1);
assert.equal(
  await p
    .locator("#rates")
    .evaluate((form) => new FormData(form).has("duration")),
  false,
);
assert.match(
  await p.innerText(".bill"),
  /600\s₽ в день/,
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
assert.match(await p.innerText("form [role=status]"), /Проверка пройдена/);
await p.click("#contacts .bookingNext button");
assert.equal(await p.isEnabled("#name"), true);
assert.equal(await p.inputValue("#name"), "Иван Иванов");
assert.equal(await p.locator("#about audio, .statement").count(), 0);
assert.equal(await p.locator("#about article").count(), 4);
await p.locator("#about").scrollIntoViewIfNeeded();
await p.waitForTimeout(1000);
await p.locator("#about").screenshot({ path: ".runtime/about.png" });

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
const swatches = await p.locator(".models i").evaluateAll((dots) =>
  dots.map((dot) => getComputedStyle(dot).backgroundColor),
);
assert.equal(new Set(swatches).size, 3);
await p.setViewportSize({ width: 1440, height: 900 });
await p.waitForSelector(".models img");
const previews = await p.locator(".models img").evaluateAll((images) =>
  images.map((img) => [img.src, getComputedStyle(img).filter]),
);
assert.equal(new Set(previews.map(([src]) => src)).size, 1);
assert.equal(new Set(previews.map(([, filter]) => filter)).size, 3);
await p.setViewportSize({ width: 390, height: 860 });
await p.waitForSelector(".models i");
await p.locator(".bikeAngles button").nth(1).click();
await p.click(".models button:last-child");
assert.equal(await p.innerText(".modelColor"), "Зелёный");
assert.equal(await p.locator(".partPin").nth(1).getAttribute("data-viewed"), "true");
assert.equal(await p.getAttribute(".inspection", "data-view"), "bike-side.webp");
assert.equal(await p.locator(".bikePhoto").evaluate((el) => getComputedStyle(el).filter), previews[2][1]);
assert.equal(await p.inputValue("#model"), "U2 Pro Forest");
assert.equal(await p.evaluate(() => localStorage.getItem("wenbox.u2.color")), "green");
await p.click("#modelChoice");
assert.equal(await p.getByRole("option").count(), 3);
await p.keyboard.press("Escape");
assert.equal(await p.getAttribute("#modelChoice", "aria-expanded"), "false");
await p.click("#modelChoice");
await p.keyboard.press("ArrowUp");
await p.keyboard.press("Enter");
assert.equal(await p.inputValue("#model"), "U2 Pro Ocean");
assert.equal(await p.innerText(".modelColor"), "Голубой");
assert.equal(await p.getAttribute(".inspection", "data-view"), "bike-side.webp");
assert.equal(await p.locator(".bikePhoto").evaluate((el) => getComputedStyle(el).filter), previews[1][1]);
await p.locator(".bikeAngles button").first().click();
assert.equal(await p.locator(".partPin").first().getAttribute("data-viewed"), "true");
assert.equal(await p.innerText(".selectedBike"), "U2 Pro Ocean");
assert.equal(await p.evaluate(() => localStorage.getItem("wenbox.u2.color")), "blue");
await p.locator("#bikes").screenshot({ path: ".runtime/models.png" });
await p.click(".modes button:last-child");
for (const [i, total] of ["130000", "135000", "142000"].entries()) {
  await p.locator(".plan").nth(i).click();
  await p.waitForTimeout(400);
  assert.equal(await p.locator(".bill details, .bill ol").count(), 0);
  assert.ok((await p.innerText(".bill")).includes([20, 25, 33][i] + " платеж"));
  assert.equal(
    (await p.innerText(".premium b")).replace(/\D/g, ""),
    ["0", "5000", "12000"][i],
  );
  assert.ok((await p.innerText(".bill")).replace(/\s/g, "").includes(total));
  assert.equal(
    await p.inputValue("#duration"),
    [
      "Быстрый · 4 месяца 20 дней",
      "Оптимальный · 5 месяцев 25 дней",
      "Комфортный · 7 месяцев 21 день",
    ][i],
  );
}
await p.locator(".bill").scrollIntoViewIfNeeded();
assert.equal(await p.locator(".bar > .cta").isVisible(), true);
assert.equal(
  await p
    .locator(".bill .receipt")
    .evaluate((el) => [...el.querySelectorAll("b")].every(
      (amount) => amount.getBoundingClientRect().right <= el.getBoundingClientRect().right + 1,
    )),
  true,
);
await p.locator(".bill").screenshot({ path: ".runtime/bill.png" });
assert.equal(await p.locator(".story,.timebar,input[type=date]").count(), 0);
const route = new URL(await p.getAttribute("#collection a[target=_blank]", "href"));
assert.equal(route.searchParams.get("mode"), "routes");
assert.equal(route.searchParams.get("rtext"), "~55.755277,37.617680");
assert.equal(route.searchParams.get("rtt"), "pd");
const labels = ["Завтра", "Послезавтра", "Через 3 дня", "Через 4 дня"];
assert.deepEqual(await p.locator("#rates .pickup button span:last-child").allTextContents(), labels);
assert.equal(await p.locator("#rates .pickup input[type=range]").count(), 0);
const pickupDate = p.locator('#rates input[name="start"]');
const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Moscow" }).format(new Date());
for (const [i, label] of labels.entries()) {
  await p.locator("#rates .pickup").getByRole("button", { name: new RegExp("^" + label + ",") }).click();
  assert.equal(Number(await p.locator('.pickup button[aria-pressed="true"] b').innerText()),
    new Date(await pickupDate.inputValue()).getUTCDate());
  assert.equal(Date.parse(await pickupDate.inputValue()) - Date.parse(today), (i + 1) * 86400000);
}
await p.locator(".billFrame").scrollIntoViewIfNeeded();
await p.waitForSelector('.bill[data-printed="true"]');
const buyDate = await pickupDate.inputValue();
await p.click(".modes button:first-child");
assert.equal(await pickupDate.inputValue(), buyDate);
await p.click(".modes button:last-child");
assert.equal(await pickupDate.inputValue(), buyDate);
await p.click("form .pickup button:nth-child(2)");
assert.equal(
  await p.getAttribute("#rates .pickup button:nth-child(2)", "aria-pressed"),
  "true",
);
assert.equal(await p.locator(".faq summary").count(), 7);
const repair = p.locator(".faq details").filter({ hasText: "Кто оплачивает ремонт?" });
await repair.locator("summary").click();
assert.match(await repair.innerText(), /Если нужен ремонт, свяжитесь с офисом/);
assert.equal(await repair.locator("svg").count(), 4);
await repair.getByRole("link", { name: "Контакты офиса" }).click();
assert.equal(new URL(p.url()).hash, "#office-contact");
assert.equal(await p.locator("#collection #office-contact").count(), 1);
assert.doesNotMatch(await p.locator("main").textContent(), /[—–]|парк/i);
await p.click(".social>button");
await p.keyboard.press("Tab");
assert.equal(await p.locator(".social div button:first-child:focus").count(), 1);
await p.click(".social div button:last-of-type");
assert.match(await p.innerText(".social p"), /WhatsApp/);
await p.keyboard.press("Escape");
assert.equal(await p.locator(".social > button:focus").count(), 1);
const mobile = await browser.newPage({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
  reducedMotion: "reduce",
});
await mobile.goto(baseURL);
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
for (const [width, height] of [
  [320, 568],
  [375, 667],
  [390, 844],
  [360, 800],
  [430, 932],
  [568, 320],
  [667, 375],
  [844, 390],
  [932, 430],
  [768, 1024],
]) {
  await mobile.setViewportSize({ width, height });
  const layout = await mobile.evaluate(() => {
    const box = (selector) => document.querySelector(selector).getBoundingClientRect();
    return {
      width: document.documentElement.scrollWidth,
      bottom: Math.max(box("#home .actions").bottom, box(".gallery").bottom),
      menuBottom: box(".bar").bottom,
      titleTop: box("h1").top,
    };
  });
  assert.equal(layout.width, width);
  assert.ok(layout.titleTop >= layout.menuBottom, `Header overlap at ${width}`);
  assert.ok(layout.bottom <= height, `Hero controls below screen at ${width}`);
}
await mobile.setViewportSize({ width: 320, height: 800 });
await mobile.tap(".menu");
await mobile.keyboard.press("Tab");
await mobile.keyboard.press("Escape");
assert.equal(await mobile.locator(".menu:focus").count(), 1);
await mobile.tap(".menu");
assert.equal(await mobile.locator(".drawer a").count(), 4);
await mobile.tap('.drawer a[href="#office"]');
assert.equal(new URL(mobile.url()).hash, "#office");
await mobile.tap(".officeAddress");
await mobile.tap("#collection .social > button");
await mobile.waitForSelector("#collection .social div button");
await mobile.keyboard.press("Escape");
await mobile.tap("header .logo");
assert.equal(await mobile.locator("#home .actions a:visible, .bar .cta:visible").count(), 1);
await mobile.tap('#home .actions a[href="#bikes"]');
await mobile.tap(".modelInfo summary");
assert.ok(await mobile.locator(".specs").isVisible());
await mobile.tap(".modelInfo summary");
await mobile.locator("#about summary").first().tap();
assert.ok(await mobile.locator("#about p").first().isVisible());
await mobile.locator("#about summary").first().tap();
await mobile.tap(".models button:first-child");
await mobile.locator(".inspection").scrollIntoViewIfNeeded();
await mobile.waitForSelector(".swipeHint");
await mobile.locator(".partPin").first().tap();
assert.equal(await mobile.locator(".swipeHint").count(), 0);
await mobile.tap(".inspection .overview");
assert.equal(await mobile.locator(".partPin").first().getAttribute("data-viewed"), "true");
await mobile.waitForSelector('.bar .cta[href="#rates"]');
assert.equal(await mobile.innerText("#bikes .steps [aria-current]"), "Модель");
await mobile.tap(".bar .cta");
assert.equal(new URL(mobile.url()).hash, "#rates");
await mobile.waitForSelector('.bar .cta[href="#contacts"]');
await mobile.locator("#rates").evaluate((section) => {
  window.scrollBy({ top: section.getBoundingClientRect().top - 265, behavior: "instant" });
});
await mobile.waitForSelector('.bar .cta[href="#rates"]');
await mobile.tap(".modes button:first-child");
await mobile.waitForSelector('.bar .cta[href="#contacts"]');
assert.equal(await mobile.innerText("#rates .terms .steps [aria-current]"), "Тариф");
await mobile.tap(".bar .cta");
assert.equal(new URL(mobile.url()).hash, "#contacts");
assert.equal(await mobile.innerText("#contacts .steps [aria-current]"), "Заявка");
await mobile.tap('#contacts .steps a[href="#rates"]');
assert.equal(await mobile.locator("#duration, #months").count(), 0);
const bill = (await mobile.innerText(".bill")).replace(/\s/g, "");
assert.ok(bill.includes("4200") && bill.includes("9200"));
await mobile.click(".modes button:last-child");
await mobile.locator(".plan").last().click();
assert.equal(await mobile.locator(".bill details, .bill ol").count(), 0);
assert.equal(
  await mobile.evaluate(() => document.documentElement.scrollWidth),
  320,
);
await mobile.locator("#rates").screenshot({ path: ".runtime/rates320.png" });
await mobile.tap("#contacts .cta");
await mobile.waitForSelector("#nameError");
await mobile.fill("#name", "Иван Иванов");
await mobile.fill("#tel", "+79990000000");
await mobile.tap(".expandFields");
await mobile.setViewportSize({ width: 320, height: 310 });
await mobile.tap("#email");
const field = await mobile.locator("#email").boundingBox();
assert.ok(field.y >= 70 && field.y + field.height <= 310);
await mobile.setViewportSize({ width: 320, height: 800 });
await mobile.tap("#contacts .cta");
await mobile.waitForSelector("#contacts [role=status] p");
await mobile.tap(".bookingNext a");
assert.equal(new URL(mobile.url()).hash, "#office");
for (const [title, file] of [["Внутри", "office-inside.webp"], ["Вход", "office.webp"]]) {
  const button = mobile.getByRole("button", { name: title, exact: true });
  await button.tap();
  assert.equal(await button.getAttribute("aria-pressed"), "true");
  await mobile.locator("#office img").evaluate((img) => img.decode());
  assert.ok((await mobile.getAttribute("#office img", "src")).endsWith(file));
}
await mobile.tap(".officeAddress");
assert.equal(new URL(mobile.url()).hash, "#collection");
const retina = await browser.newPage({
  viewport: { width: 1200, height: 800 },
  deviceScaleFactor: 2,
  reducedMotion: "reduce",
});
await retina.goto(baseURL);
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
await p.clock.install({ time: new Date("2026-12-31T20:55:00Z") });
await p.goto("about:blank");
await p.goto(baseURL + "/#rates");
await pickupDate.waitFor({ state: "attached" });
const offset = await p.locator("#rates").evaluate(async (section) => {
  await document.fonts.ready;
  const padding = getComputedStyle(document.documentElement).scrollPaddingTop;
  return section.getBoundingClientRect().top - parseFloat(padding);
});
assert.ok(Math.abs(offset) < 2, `Anchor offset: ${offset}`);
assert.equal(await pickupDate.inputValue(), "2027-01-01");
await p.clock.fastForward(300000);
await p.waitForSelector('input[name=start][value="2027-01-02"]', { state: "attached" });
await browser.close();
await server.close();
assert.deepEqual(errors, []);
console.log("Проверки пройдены");
