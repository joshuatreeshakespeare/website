import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { answerRequest, type Answer, type FolderContents } from "./folder-answer.ts";
import { pagePaths } from "./page-paths.ts";

export function pagePathsIn(folder: string): string[] {
  return pagePaths(readdirSync(folder, { recursive: true, encoding: "utf8" }));
}

function contentsOf(folder: string): FolderContents {
  const statOf = (path: string) => (existsSync(join(folder, path)) ? statSync(join(folder, path)) : undefined);
  return {
    isFile: (path) => statOf(path)?.isFile() ?? false,
    isFolder: (path) => statOf(path)?.isDirectory() ?? false,
  };
}

function responseFor(answer: Answer, folder: string): Response {
  if (answer.kind === "redirect") {
    return Response.redirect(answer.location, 301);
  }
  if (answer.kind === "not found") {
    return new Response("Not found", { status: 404 });
  }
  return new Response(Bun.file(join(folder, answer.filePath)), { status: answer.status });
}

export function serveFolder(folder: string, port: number, sitePath = "/"): Bun.Server<undefined> {
  const contents = contentsOf(folder);
  return Bun.serve({
    port,
    fetch(request) {
      return responseFor(answerRequest(new URL(request.url).pathname, sitePath, contents), folder);
    },
  });
}
