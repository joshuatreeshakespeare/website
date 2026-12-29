import { describe, expect, test } from "bun:test";
import { unshownBandLooks } from "./band-looks.ts";

describe("unshownBandLooks", () => {
  test("names a look the stylesheet defines that no shown band has", () => {
    expect(unshownBandLooks(".band-peach {\n  color: red;\n}\n", ["band"])).toEqual(["peach"]);
  });

  test("leaves out a look a shown band has", () => {
    expect(unshownBandLooks(".band-peach {\n  color: red;\n}\n", ["band", "band-peach"])).toEqual([]);
  });

  test("leaves out the band title, which is not a look", () => {
    expect(unshownBandLooks(".band-title {\n  color: red;\n}\n", ["band"])).toEqual([]);
  });

  test("names each unshown look once, however many selectors use it", () => {
    expect(
      unshownBandLooks(".band-peach {\n  color: red;\n}\n\n.band-peach h1 {\n  color: red;\n}\n", ["band"]),
    ).toEqual(["peach"]);
  });
});
