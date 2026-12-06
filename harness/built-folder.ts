import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

export function pagePathsIn(folder: string): string[] {
  return readdirSync(folder, { recursive: true, encoding: "utf8" })
    .filter((filePath) => filePath.endsWith(".html"))
    .map((filePath) => `/${filePath.replace(/index\.html$/, "")}`);
}

function isFolderWithoutSlash(filePath: string, pathname: string): boolean {
  return !pathname.endsWith("/") && existsSync(filePath) && statSync(filePath).isDirectory();
}

export function serveFolder(folder: string, port: number, sitePath = "/"): Bun.Server<undefined> {
  return Bun.serve({
    port,
    async fetch(request) {
      const { pathname: requestPath } = new URL(request.url);
      if (!requestPath.startsWith(sitePath)) {
        return new Response("Not found", { status: 404 });
      }
      const pathname = `/${requestPath.slice(sitePath.length)}`;
      if (isFolderWithoutSlash(join(folder, decodeURIComponent(pathname)), pathname)) {
        return Response.redirect(`${requestPath}/`, 301);
      }
      const file = Bun.file(join(folder, decodeURIComponent(pathname), pathname.endsWith("/") ? "index.html" : ""));
      return (await file.exists()) ? new Response(file) : new Response("Not found", { status: 404 });
    },
  });
}
