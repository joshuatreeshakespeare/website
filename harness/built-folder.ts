import { readdirSync } from "node:fs";
import { join } from "node:path";

export function pagePathsIn(folder: string): string[] {
  return readdirSync(folder, { recursive: true, encoding: "utf8" })
    .filter((filePath) => filePath.endsWith(".html"))
    .map((filePath) => `/${filePath.replace(/index\.html$/, "")}`);
}

export function serveFolder(folder: string, port: number): Bun.Server<undefined> {
  return Bun.serve({
    port,
    async fetch(request) {
      const { pathname } = new URL(request.url);
      const file = Bun.file(join(folder, decodeURIComponent(pathname), pathname.endsWith("/") ? "index.html" : ""));
      return (await file.exists()) ? new Response(file) : new Response("Not found", { status: 404 });
    },
  });
}
