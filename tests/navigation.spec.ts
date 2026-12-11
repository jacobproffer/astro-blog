import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const isMobile = (projectName: string) => projectName === "mobile";

const primaryNav = (page: Page) => page.getByRole("navigation", { name: "Primary" });
const menuToggle = (page: Page) => primaryNav(page).getByRole("button", { name: /Menu/ });

test.describe("Primary navigation", () => {
  test("marks the current section with aria-current", async ({ page }, testInfo) => {
    await page.goto("/travel/");
    const nav = primaryNav(page);

    if (isMobile(testInfo.project.name)) await menuToggle(page).click();

    await expect(nav.getByRole("link", { name: "Travel" })).toHaveAttribute("aria-current", "page");
    await expect(nav.getByRole("link", { name: "Japanese" })).not.toHaveAttribute("aria-current");
  });

  test("shows links without a toggle on desktop", async ({ page }, testInfo) => {
    test.skip(isMobile(testInfo.project.name), "Desktop-only");

    await page.goto("/");
    const nav = primaryNav(page);

    await expect(menuToggle(page)).toBeHidden();
    await expect(nav.getByRole("link", { name: "Japanese" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Travel" })).toBeVisible();
  });
});

test.describe("Mobile menu", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(!isMobile(testInfo.project.name), "Mobile-only");
  });

  test("opens and closes with the toggle", async ({ page }) => {
    await page.goto("/");
    const toggle = menuToggle(page);
    const travelLink = primaryNav(page).getByRole("link", { name: "Travel" });

    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toHaveText("Open Menu");
    await expect(travelLink).toBeHidden();

    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(toggle).toHaveText("Close Menu");
    await expect(travelLink).toBeVisible();

    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(travelLink).toBeHidden();
  });

  test("Escape closes the menu and returns focus to the toggle", async ({ page }) => {
    await page.goto("/");
    const toggle = menuToggle(page);

    await toggle.click();
    await primaryNav(page).getByRole("link", { name: "Japanese" }).focus();
    await page.keyboard.press("Escape");

    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toBeFocused();
  });

  test("closes when clicking outside", async ({ page }) => {
    await page.goto("/");
    const toggle = menuToggle(page);

    await toggle.click();
    await page.mouse.click(10, 700);

    await expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  test("has no axe violations while open", async ({ page }) => {
    await page.goto("/");
    await menuToggle(page).click();

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(results.violations).toEqual([]);
  });

  test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });

    test("shows all links and no toggle", async ({ page }) => {
      await page.goto("/");

      await expect(menuToggle(page)).toBeHidden();
      await expect(primaryNav(page).getByRole("link", { name: "Travel" })).toBeVisible();
    });
  });
});

test.describe("Footer", () => {
  test("has taxonomy links and a copyright notice", async ({ page }) => {
    await page.goto("/");
    const footer = page.getByRole("contentinfo");

    await expect(
      footer.getByRole("navigation", { name: "Taxonomies" }).getByRole("link"),
    ).toHaveCount(3);
    await expect(footer).toContainText(`© Jacob Proffer ${new Date().getFullYear()}`);
  });
});

test.describe("Content", () => {
  test("old Hugo alias redirects to the post", async ({ page }) => {
    await page.goto("/education/learning-hiragana/");
    await expect(page).toHaveURL(/\/japanese\/learning-hiragana\/$/);
  });

  test("RSS feed is served at /index.xml", async ({ request }) => {
    const response = await request.get("/index.xml");
    expect(response.ok()).toBe(true);
    expect(await response.text()).toContain("<rss");
  });

  test("section feeds are served where Hugo had them", async ({ request }) => {
    for (const path of ["/travel/index.xml", "/japanese/index.xml"]) {
      const response = await request.get(path);
      expect(response.ok()).toBe(true);
      expect(await response.text()).toContain("<rss");
    }
  });

  test("sitemap lists posts with lastmod and skips noindexed pages", async ({ request }) => {
    const response = await request.get("/sitemap.xml");
    expect(response.ok()).toBe(true);
    const xml = await response.text();
    expect(xml).toContain("/travel/japan-blog-04/</loc><lastmod>");
    expect(xml).not.toContain("/categories/");
    expect(xml).not.toContain("/404");
  });

  test("thin tag pages and the 404 page are noindexed", async ({ page }) => {
    for (const path of ["/tags/adjective/", "/nope/"]) {
      await page.goto(path);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    }
    await page.goto("/tags/japan/");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /^index/);
  });

  test("llms.txt lists every post as Markdown", async ({ request }) => {
    const text = await (await request.get("/llms.txt")).text();
    expect(text).toMatch(/^# Jacob Proffer/);
    expect(text).toContain("/travel/japan-blog-04.md)");
  });

  test("posts have a Markdown copy without MDX components", async ({ request }) => {
    const response = await request.get("/travel/south-coast-iceland.md");
    expect(response.ok()).toBe(true);
    const md = await response.text();
    expect(md).toMatch(/^# Exploring Iceland's South Coast/);
    expect(md).toMatch(/!\[[^\]]*\]\(https:\/\/jacobproffer\.com\/_astro\/.+\.webp\)/);
    expect(md).not.toMatch(/<Figure|<ImageGrid/);
  });

  test("RSS items include full post content", async ({ request }) => {
    const xml = await (await request.get("/travel/index.xml")).text();
    expect(xml).toContain("<content:encoded>");
  });

  test("post images offer AVIF", async ({ page }) => {
    await page.goto("/travel/japan-blog-04/");
    await expect(page.locator('article picture source[type="image/avif"]').first()).toBeAttached();
  });

  test("post images are optimized by Astro", async ({ page }) => {
    await page.goto("/travel/japan-blog-04/");
    const src = await page.locator("article img").nth(1).getAttribute("src");
    expect(src).toMatch(/^\/_astro\/.+\.webp$/);
  });
});
