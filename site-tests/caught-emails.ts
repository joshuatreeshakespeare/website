import { test as base } from "@playwright/test";

type CaughtEmailsWindow = { caughtEmails: string[] };

function catchEmails() {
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
  window.addEventListener("submit", (event) => {
    const form = event.target;
    if (event.defaultPrevented || !(form instanceof HTMLFormElement) || !form.action.startsWith("mailto:")) return;
    event.preventDefault();
    const fields = new URLSearchParams(
      [...new FormData(form, event.submitter)].map(([name, value]) => [name, String(value)]),
    );
    caughtEmails.push(`${form.action}?${fields.toString().replaceAll("+", "%20")}`);
  });
}

export const test = base.extend<{ caughtEmails: () => Promise<string[]> }>({
  caughtEmails: [
    async ({ page }, use) => {
      await page.addInitScript(catchEmails);
      await use(() => page.evaluate(() => (window as unknown as CaughtEmailsWindow).caughtEmails));
    },
    { auto: true },
  ],
});
