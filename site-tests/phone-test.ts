import { test as base } from "@playwright/test";

export const test = base.extend<{ phone: boolean }>({ phone: [false, { option: true }] });
