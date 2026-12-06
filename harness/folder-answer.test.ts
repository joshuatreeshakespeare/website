import { describe, expect, test } from "bun:test";
import { answerRequest } from "./folder-answer.ts";

function folderOf(files: string[]) {
  return {
    isFile: (path: string) => files.includes(path),
    isFolder: (path: string) => files.some((file) => file.startsWith(`${path}/`)),
  };
}

describe("answerRequest", () => {
  test("answers a folder's address with its index.html", () => {
    const answer = answerRequest("/website/about/", "/website/", folderOf(["/about/index.html"]));

    expect(answer).toEqual({ kind: "file", filePath: "/about/index.html", status: 200 });
  });

  test("redirects a folder asked for without its slash to the slashed address", () => {
    const answer = answerRequest("/website/about", "/website/", folderOf(["/about/index.html"]));

    expect(answer).toEqual({ kind: "redirect", location: "/website/about/" });
  });

  test("finds a page whose address escapes an ampersand", () => {
    const answer = answerRequest("/website/r-%26-j/", "/website/", folderOf(["/r-&-j/index.html"]));

    expect(answer).toEqual({ kind: "file", filePath: "/r-&-j/index.html", status: 200 });
  });

  test("answers an unknown address with the site's 404 page", () => {
    const answer = answerRequest("/website/no-such-page/", "/website/", folderOf(["/404.html"]));

    expect(answer).toEqual({ kind: "file", filePath: "/404.html", status: 404 });
  });

  test("answers not found when the site has no 404 page", () => {
    const answer = answerRequest("/website/no-such-page/", "/website/", folderOf(["/index.html"]));

    expect(answer).toEqual({ kind: "not found" });
  });

  test("answers not found outside the site's path", () => {
    const answer = answerRequest("/elsewhere/", "/website/", folderOf(["/404.html"]));

    expect(answer).toEqual({ kind: "not found" });
  });
});
