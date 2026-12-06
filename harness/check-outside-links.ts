import type { BrokenLink } from "./broken-links-issue.ts";
import type { OutsideLink } from "./outside-links.ts";

export type Fetch = (url: string, init: RequestInit) => Promise<Response>;
export type Sleep = (milliseconds: number) => Promise<void>;
export type Outside = { fetch: Fetch; sleep: Sleep };

const userAgent = "Mozilla/5.0 (compatible; jtsc-website-link-check)";
const timeoutMilliseconds = 15_000;
const pauseBetweenRequestsToOneHost = 2000;

function politeRequester({ fetch, sleep }: Outside) {
  const hostsAsked = new Set<string>();
  return async (method: string, url: string) => {
    const host = new URL(url).host;
    if (hostsAsked.has(host)) await sleep(pauseBetweenRequestsToOneHost);
    hostsAsked.add(host);
    return fetch(url, {
      method,
      headers: { "User-Agent": userAgent },
      signal: AbortSignal.timeout(timeoutMilliseconds),
    });
  };
}

async function problemWith(url: string, request: ReturnType<typeof politeRequester>): Promise<string | undefined> {
  try {
    if ((await request("HEAD", url)).ok) return undefined;
    const response = await request("GET", url);
    return response.ok ? undefined : `HTTP ${response.status}`;
  } catch (error) {
    return (error as Error).name === "TimeoutError" ? "timed out" : (error as Error).message;
  }
}

export async function checkOutsideLinks(links: OutsideLink[], outside: Outside): Promise<BrokenLink[]> {
  const request = politeRequester(outside);
  const brokenLinks: BrokenLink[] = [];
  for (const link of links) {
    const problem = await problemWith(link.url, request);
    if (problem !== undefined) brokenLinks.push({ ...link, problem });
  }
  return brokenLinks;
}
