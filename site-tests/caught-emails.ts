import { test as base } from "@playwright/test";

type CaughtEmailsWindow = { caughtEmails: string[] };

function catchEmailLinkClicks() {
  const caughtEmails: string[] = [];
  (window as unknown as CaughtEmailsWindow).caughtEmails = caughtEmails;
  document.addEventListener(
    "click",
    (event) => {
      const link =
        event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="mailto:"]') : null;
      if (link === null) return;
      event.preventDefault();
      caughtEmails.push(link.href);
    },
    true,
  );
}

export const test = base.extend<{ caughtEmails: () => Promise<string[]> }>({
  caughtEmails: async ({ page }, use) => {
    await page.addInitScript(catchEmailLinkClicks);
    await use(() => page.evaluate(() => (window as unknown as CaughtEmailsWindow).caughtEmails));
  },
});
