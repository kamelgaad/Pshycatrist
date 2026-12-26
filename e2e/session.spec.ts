import { expect, test, type Browser, type Page } from "@playwright/test";

const password = process.env.DEMO_PASSWORD ?? "demo-password-local";
async function signIn(browser: Browser, email: string, next = "/sessions") {
  // Each sign-in comes from its own address, so the sign-in limit (8 a minute) does not trip.
  const ip = Array.from(crypto.getRandomValues(new Uint8Array(3))).join(".");
  const page = await (await browser.newContext({ extraHTTPHeaders: { "x-forwarded-for": `10.${ip}` } })).newPage();
  await page.goto(`/sign-in?next=${encodeURIComponent(next)}`);
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL(`**${next}`);
  return page;
}
async function book(page: Page, start: "later" | "now", mode: "Chat" | "Video") {
  await page.locator("label.mode", { hasText: mode }).click();
  await page.getByRole("group", { name: "Day" }).getByRole("button").last().click();
  await page.getByRole("group", { name: "Time" }).getByRole("button").first().click();
  await page.getByLabel(/Anything to share first/).fill("I sleep about four hours.");
  await page.getByRole("checkbox", { name: /online care/ }).check();
  await page.getByRole("button", { name: /^Pay/ }).click();
  await page.waitForURL("**/dev/pay/**");
  await page.getByRole("button", { name: start === "now" ? "Pay and start the session now" : /^Pretend/ }).click();
  await page.waitForURL("**/sessions/**");
}
const playing = (page: Page) => page.waitForFunction(() => {
  const v = document.querySelector<HTMLVideoElement>("video.remote");
  return !!v && !v.hidden && v.videoWidth > 0 && v.currentTime > 0.5;
}, null, { timeout: 30_000 });

test("book, pay, then meet by video and chat", async ({ browser }) => {
  const client = await signIn(browser, "client@demo.test", "/book");
  await book(client, "now", "Video");
  const url = client.url();
  // The client never chose this person: the site did.
  const name = (await client.locator("h1").textContent())!.trim();
  const doctor = await signIn(browser, `${name.toLowerCase().replace(/\./g, "").replaceAll(" ", "-")}@demo.test`);
  await doctor.goto(url);
  await expect(client.getByRole("status").filter({ hasText: `${name} is here.` })).toBeVisible();
  await expect(doctor.getByText("I sleep about four hours.")).toBeAttached();

  await client.getByRole("textbox", { name: "Message" }).fill("Hello doctor");
  await client.getByRole("textbox", { name: "Message" }).press("Enter");
  await expect(doctor.getByRole("log").getByText("Hello doctor")).toBeVisible();
  await doctor.getByRole("textbox", { name: "Message" }).fill("Hello, good to meet you");
  await doctor.getByRole("button", { name: "Send" }).click();
  await expect(client.getByRole("log").getByText("Hello, good to meet you")).toBeVisible();

  await client.getByRole("button", { name: "Turn on camera and join" }).click();
  await doctor.getByRole("button", { name: "Turn on camera and join" }).click();
  await Promise.all([playing(client), playing(doctor)]);
  await client.evaluate(() => window.scrollTo(0, 0));
  await client.screenshot({ path: "test-results/room.png" });

  // Dropping out and coming back reconnects, in either direction.
  await client.reload();
  await expect(client.getByRole("log").getByText("Hello doctor")).toBeVisible();
  await client.getByRole("button", { name: "Turn on camera and join" }).click();
  await Promise.all([playing(client), playing(doctor)]);
  await doctor.getByRole("button", { name: "Leave video" }).click();
  await doctor.getByRole("button", { name: "Turn on camera and join" }).click();
  await Promise.all([playing(client), playing(doctor)]);

  const stranger = await signIn(browser, "admin@demo.test");
  expect((await stranger.goto(url))!.status()).toBe(404);
  expect((await stranger.request.get(url.replace("/sessions/", "/api/sessions/") + "/messages")).status()).toBe(404);
});

test("cancel a future chat session", async ({ browser }) => {
  const client = await signIn(browser, "client@demo.test", "/book");
  await book(client, "later", "Chat");
  await expect(client.getByText("The room opens 10 minutes before")).toBeVisible();
  await client.getByRole("button", { name: "Cancel this session" }).click();
  await expect(client.getByText("This session was cancelled")).toBeVisible();
  await expect(client.getByText("on its way back to you")).toBeVisible();
});

for (const [country, chat, video] of [["IN", "₹399", "₹699"], ["US", "$70", "$125"], ["GB", "£70", "£125"], ["DE", "€35", "€65"], ["AE", "210", "375"]] as const) {
  test(`price in ${country}`, async ({ page, context }) => {
    await context.addCookies([{ name: "dev_country", value: country, url: "http://localhost:3000" }]);
    await page.goto("/");
    await expect(page.locator(".choose .price")).toContainText([chat, video]);
  });
}
test("a country we haven't opened shows no price", async ({ page, context }) => {
  await context.addCookies([{ name: "dev_country", value: "BR", url: "http://localhost:3000" }]);
  await page.goto("/");
  await expect(page.getByText("We're not in your country yet")).toBeVisible();
  await expect(page.locator(".price")).toHaveCount(0);
});

test("no page scrolls sideways on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  for (const path of ["/", "/book", "/book?mode=chat", "/blogs", "/mind/heart-races-for-no-reason", "/sign-in", "/sign-up", "/privacy", "/terms"]) {
    await page.goto(path);
    const wide = await page.evaluate(() => [...document.querySelectorAll("main *, header *, footer *")].filter((e) => !e.closest(".days") && e.getBoundingClientRect().right > innerWidth + 1).map((e) => e.outerHTML.slice(0, 80)));
    expect(wide, path).toEqual([]);
  }
});

test("the booking bar works from the keyboard and carries over", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const [mode, date, time] = ["Chat or video", "Date", "Time"].map((name) => page.getByRole("combobox", { name, exact: true }));
  await time.click();
  await expect(page.getByText("Pick a date first.")).toBeVisible();
  await mode.focus();
  await page.keyboard.press("Enter"); await page.keyboard.press("ArrowDown"); await page.keyboard.press("Enter");
  await expect(mode).toHaveText("Video");
  await date.press("ArrowDown"); await page.keyboard.press("Escape");
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await date.click(); await page.getByRole("option").nth(2).click();
  await time.click(); await page.getByRole("option").nth(1).click();
  const picked = await time.innerText();
  await page.getByRole("button", { name: "Find a time" }).click();
  await expect(page).toHaveURL(/mode=video&day=.+&at=/);
  await expect(page.locator(".total")).toContainText(picked);
});

test("asking to join the app beta", async ({ page }) => {
  // A fresh address each run, so the hourly limit on sign-ups does not stop the tests.
  await page.setExtraHTTPHeaders({ "x-forwarded-for": `10.${[0, 0, 0].map(() => Math.floor(Math.random() * 250)).join(".")}` });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const form = page.locator("#apps"), email = form.getByLabel("Your email");
  await email.fill("beta@demo.test");
  await form.getByRole("button", { name: "Join the beta" }).click();
  await expect(form.getByText("Pick iOS, Android or both.")).toBeVisible();
  await expect(email).toHaveValue("beta@demo.test");
  await form.getByText("Android", { exact: true }).click();
  await form.getByRole("button", { name: "Join the beta" }).click();
  await expect(form.getByText("You're on the list.")).toBeVisible();
});

test("from a line on the homepage to booking", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "I feel nothing lately" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("I feel nothing lately");
  await expect(page.getByLabel("Urgent help").getByRole("link").first()).toHaveAttribute("href", /^tel:/);

  // Pick a step, then a moment, and it becomes a plan. None of it leaves the browser.
  const sent: string[] = []; page.on("request", (q) => { if (q.method() !== "GET") sent.push(q.url()); });
  await page.getByText("Sit near someone you trust.").click();
  await page.getByRole("button", { name: "This week" }).click();
  await expect(page.getByRole("status").filter({ hasText: "This week: Sit near someone you trust." })).toBeVisible();
  await page.getByLabel(/Say it here first/).fill("I haven't told anyone this.");
  expect(sent).toEqual([]);

  // What they wrote waits in the tab, through booking and signing in.
  await page.getByRole("main").getByRole("link", { name: "Book a session" }).click();
  await expect(page).toHaveURL(/\/book$/);
  await page.locator("label.mode", { hasText: "Chat" }).click();
  await page.getByRole("group", { name: "Time" }).getByRole("button").first().click();
  await expect(page.getByText("What you wrote is still here.")).toBeVisible();
  await page.setExtraHTTPHeaders({ "x-forwarded-for": `10.9.${Date.now() % 250}.7` });
  await page.getByRole("link", { name: "Sign in to book" }).click();
  await page.waitForURL("**/sign-in**"); await page.waitForLoadState("networkidle");
  await page.getByLabel("Email").fill("client@demo.test");
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByLabel(/Anything to share first/)).toHaveValue("I haven't told anyone this.");
  expect((await page.goto("/mind/nope"))!.status()).toBe(404);
});

test("the homepage answers a worry before asking for a booking", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Let it Go");
  await page.getByText("Will anyone find out?").click();
  await expect(page.getByText("Our emails never say what a session is about.")).toBeVisible();
  await page.getByText("What if we don't get along?").click();
  await expect(page.getByText("Our emails never say what a session is about.")).toBeHidden();
});

test("a blog post answers questions and shows where each number comes from", async ({ page }) => {
  await page.goto("/blogs");
  await page.getByRole("link", { name: /Do antidepressants work/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Do antidepressants work/);
  await expect(page.locator(".cite").first()).toHaveAttribute("href", /^https:\/\//);
  const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(data["@graph"][1].mainEntity.length).toBe(await page.locator(".post-body h2[id]:not(#limits)").count());
  await expect(page.getByText("Checked by a psychiatrist")).toBeVisible();
  await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
  expect((await page.goto("/blogs/nope"))!.status()).toBe(404);
});

test("files and reports stay between the two people in a session", async ({ browser }) => {
  const enter = async (section: string, name: RegExp) => {
    const page = await (await browser.newContext()).newPage();
    await page.goto("/dev/screens"); await page.waitForLoadState("networkidle");
    await page.locator("section", { hasText: section }).getByRole("button", { name }).click();
    await page.waitForURL((u) => !u.pathname.startsWith("/dev/screens"));
    return page;
  };
  const client = await enter("What a client sees", /^Chat/), doctor = await enter("What a psychiatrist sees", /^Chat/), admin = await enter("What your team sees", /^Review/);
  const name = `notes-${Date.now()}.pdf`;
  await client.locator("input[type=file]").setInputFiles({ name, mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4 test") });
  await client.getByRole("button", { name: "Send", exact: true }).click();
  const link = doctor.locator("a.file", { hasText: name });
  await expect(link).toBeVisible();
  const href = (await link.getAttribute("href"))!;
  expect((await doctor.request.get(href)).status()).toBe(200);
  expect((await admin.request.get(href)).status()).toBe(404);
  await client.locator("input[type=file]").setInputFiles({ name: "x.pdf", mimeType: "application/pdf", buffer: Buffer.from("<script>") });
  await client.getByRole("button", { name: "Send", exact: true }).click();
  await expect(client.getByText("We can send photos (JPG, PNG, WebP) and PDFs.")).toBeVisible();

  const writer = await enter("What a psychiatrist sees", /^Write/), words = `We talked about your week. ${Date.now()}`;
  await writer.getByLabel(/What you talked about/).fill(words);
  await writer.locator("form.write button").click();
  await expect(writer.getByText("can read it now")).toBeVisible();
  await client.goto(writer.url());
  await expect(client.getByText(words)).toBeVisible();
  expect((await admin.goto(writer.url()))!.status()).toBe(404);
  await client.goto("/sessions");
  await expect(client.getByRole("heading", { name: "Reports" })).toBeVisible();
});
