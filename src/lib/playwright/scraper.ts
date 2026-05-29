import { chromium } from "playwright";

export async function scrapeLinkedInPost(postUrl: string) {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto(postUrl, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2500);

  const names = await page.locator("span[dir='ltr']").allTextContents();
  await browser.close();
  return [...new Set(names.filter(Boolean))].slice(0, 200);
}

export async function scrapeInfluencerRecentPosts(profileUrl: string) {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto(profileUrl, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2500);

  const hrefs = await page.locator("a").evaluateAll((nodes) =>
    nodes
      .map((n) => (n as HTMLAnchorElement).href)
      .filter((href) => href.includes("/posts/") || href.includes("/activity-")),
  );
  await browser.close();

  const unique = [...new Set(hrefs)];
  return unique.slice(0, 5);
}

export async function scrapePostEngagerProfiles(postUrl: string) {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto(postUrl, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(3000);

  const profiles = await page.locator("a").evaluateAll((nodes) =>
    nodes
      .map((n) => (n as HTMLAnchorElement).href)
      .filter((href) => href.includes("linkedin.com/in/")),
  );
  await browser.close();

  return [...new Set(profiles)].slice(0, 100);
}
