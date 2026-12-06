import { describe, expect, test } from "bun:test";
import { checkOutsideLinks } from "./check-outside-links.ts";

type Request = { method: string; url: string; userAgent: string; hasTimeout: boolean };

function standInOutside(statusFor: (method: string, url: string) => number | Error) {
  const requests: Request[] = [];
  const pauses: number[] = [];
  const fetch = async (url: string, init: RequestInit) => {
    const method = init.method ?? "GET";
    const userAgent = new Headers(init.headers).get("User-Agent") ?? "";
    requests.push({ method, url, userAgent, hasTimeout: init.signal instanceof AbortSignal });
    const status = statusFor(method, url);
    if (status instanceof Error) throw status;
    return new Response(null, { status });
  };
  const sleep = async (milliseconds: number) => void pauses.push(milliseconds);
  return { outside: { fetch, sleep }, requests, pauses };
}

const zeffy = { url: "https://www.zeffy.com/donate", pages: ["/"] };
const facebook = { url: "https://www.facebook.com/jtsc", pages: ["/about/"] };

describe("checkOutsideLinks", () => {
  test("finds no broken link when HEAD succeeds", async () => {
    const { outside } = standInOutside(() => 200);

    expect(await checkOutsideLinks([zeffy], outside)).toEqual([]);
  });

  test("asks only with HEAD when HEAD succeeds", async () => {
    const { outside, requests } = standInOutside(() => 200);

    await checkOutsideLinks([zeffy], outside);

    expect(requests.map(({ method }) => method)).toEqual(["HEAD"]);
  });

  test("reports a link whose HEAD and GET both fail with their status", async () => {
    const { outside } = standInOutside(() => 404);

    expect(await checkOutsideLinks([zeffy], outside)).toEqual([{ ...zeffy, problem: "HTTP 404" }]);
  });

  test("finds no broken link when GET succeeds after HEAD fails", async () => {
    const { outside } = standInOutside((method) => (method === "HEAD" ? 405 : 200));

    expect(await checkOutsideLinks([zeffy], outside)).toEqual([]);
  });

  test("reports a link whose request times out", async () => {
    const { outside } = standInOutside(() => new DOMException("The operation timed out.", "TimeoutError"));

    expect(await checkOutsideLinks([zeffy], outside)).toEqual([{ ...zeffy, problem: "timed out" }]);
  });

  test("reports a link whose request fails with the failure's message", async () => {
    const { outside } = standInOutside(
      () => new TypeError("Unable to connect. Is the computer able to access the url?"),
    );

    expect(await checkOutsideLinks([zeffy], outside)).toEqual([
      { ...zeffy, problem: "Unable to connect. Is the computer able to access the url?" },
    ]);
  });

  test("sends a generic User-Agent with a timeout on every request", async () => {
    const { outside, requests } = standInOutside(() => 404);

    await checkOutsideLinks([zeffy], outside);

    expect(requests.map(({ userAgent, hasTimeout }) => ({ userAgent, hasTimeout }))).toEqual([
      { userAgent: "Mozilla/5.0 (compatible; jtsc-website-link-check)", hasTimeout: true },
      { userAgent: "Mozilla/5.0 (compatible; jtsc-website-link-check)", hasTimeout: true },
    ]);
  });

  test("pauses before each request to a host it has already asked", async () => {
    const { outside, pauses } = standInOutside(() => 200);

    await checkOutsideLinks([zeffy, facebook, { url: "https://www.zeffy.com/tickets", pages: ["/"] }], outside);

    expect(pauses).toEqual([2000]);
  });

  test("pauses before falling back to GET on the same host", async () => {
    const { outside, pauses } = standInOutside((method) => (method === "HEAD" ? 405 : 200));

    await checkOutsideLinks([zeffy], outside);

    expect(pauses).toEqual([2000]);
  });
});
