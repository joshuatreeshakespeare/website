import { describe, expect, test } from "bun:test";
import { mailtoUrl } from "../assets/js/mailto-url.ts";

describe("mailtoUrl", () => {
  test("addresses the email to the address with the subject", () => {
    const url = mailtoUrl("contact@example.org", "Contact Us", []);

    expect(url).toBe("mailto:contact@example.org?subject=Contact%20Us&body=");
  });

  test("writes each field in the body on its own line, as its label and value", () => {
    const fields = [
      { label: "Name", value: "Ann Example" },
      { label: "Email", value: "ann@example.org" },
    ];

    const url = mailtoUrl("contact@example.org", "Contact Us", fields);

    expect(url).toBe(
      "mailto:contact@example.org?subject=Contact%20Us&body=Name%3A%20Ann%20Example%0D%0AEmail%3A%20ann%40example.org",
    );
  });

  test("encodes a subject's characters that would otherwise end it early", () => {
    const url = mailtoUrl("contact@example.org", "R&J? #1", []);

    expect(url).toBe("mailto:contact@example.org?subject=R%26J%3F%20%231&body=");
  });
});
