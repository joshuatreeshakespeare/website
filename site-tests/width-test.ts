import { test as base } from "@playwright/test";

export const test = base.extend<{ wide: boolean }>({ wide: [false, { option: true }] });
