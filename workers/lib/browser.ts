import { chromium, type Browser } from "playwright";
import { USER_AGENT } from "./agent";
import { NotFound } from "./errors";
import { assertAllowed, checkStatus } from "./http";
import { limited } from "./limiter";

let browser: Promise<Browser> | null = null;

export async function render(target: string, waitFor?: string): Promise<string> {
  const url = await assertAllowed(target);
  browser ??= chromium.launch().catch((error) => {
    browser = null;
    throw error;
  });
  const context = await (await browser).newContext({ userAgent: USER_AGENT });
  try {
    return await limited(url.host, async () => {
      const page = await context.newPage();
      await page.route("**/*", (route) =>
        ["image", "media", "font"].includes(route.request().resourceType()) ? route.abort() : route.continue(),
      );
      const res = await page.goto(url.href, { waitUntil: "domcontentloaded", timeout: 45_000 });
      const status = res?.status() ?? 0;
      // waitFor মিললে আসল পাতা এসেছে ধরেই status-এর আটকানো বাদ: Cloudflare চ্যালেঞ্জ প্রথমে 403/503 দিয়ে
      // পরে নিজের JS-এ আসল পাতা দেখায়, তাই প্রথম response-এর status শেষ পাতার সত্যি নয়
      const landed = waitFor
        ? await page.waitForSelector(waitFor, { timeout: 20_000 }).then(() => true).catch(() => false)
        : false;
      if (!waitFor) await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => undefined);
      const html = await page.content();
      checkStatus(url.host, landed ? 200 : status, html);
      if (status === 404 || status === 410) throw new NotFound(`${url.href} ${status}`);
      if (!landed && status >= 400) throw new Error(`${url.href} HTTP ${status}`);
      return html;
    });
  } finally {
    await context.close();
  }
}

export async function closeBrowser() {
  const current = browser;
  browser = null;
  if (!current) return;
  try {
    await (await current).close();
  } catch {
    // বন্ধ করতে ব্যর্থ হলেও রান থামানোর দরকার নেই
  }
}
