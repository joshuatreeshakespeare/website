import { describe, expect, test } from "bun:test";
import { namesActGave } from "./act-leftovers.ts";

describe("namesActGave", () => {
  test("picks act's containers out of `docker ps -a --format '{{.Names}}'`", () => {
    const containers = namesActGave("act-checks-checks-6f1d2c9a0b\nhopeful_turing\npostgres\n");

    expect(containers).toEqual(["act-checks-checks-6f1d2c9a0b"]);
  });

  test("picks act's volumes, its tool cache among them, out of `docker volume ls --format '{{.Name}}'`", () => {
    const volumes = namesActGave(
      "act-toolcache\nact-checks-checks-6f1d2c9a0b\nact-checks-checks-6f1d2c9a0b-env\npostgres-data\n",
    );

    expect(volumes).toEqual(["act-toolcache", "act-checks-checks-6f1d2c9a0b", "act-checks-checks-6f1d2c9a0b-env"]);
  });

  test("finds nothing in an empty listing", () => {
    const names = namesActGave("");

    expect(names).toEqual([]);
  });
});
