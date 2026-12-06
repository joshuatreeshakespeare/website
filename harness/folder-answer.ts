export type FolderContents = { isFile: (path: string) => boolean; isFolder: (path: string) => boolean };

export type Answer =
  | { kind: "file"; filePath: string; status: 200 | 404 }
  | { kind: "redirect"; location: string }
  | { kind: "not found" };

const notFoundPage = "/404.html";

function fileOrNotFoundPage(filePath: string, folder: FolderContents): Answer {
  if (folder.isFile(filePath)) {
    return { kind: "file", filePath, status: 200 };
  }
  return folder.isFile(notFoundPage) ? { kind: "file", filePath: notFoundPage, status: 404 } : { kind: "not found" };
}

export function answerRequest(requestPath: string, sitePath: string, folder: FolderContents): Answer {
  if (!requestPath.startsWith(sitePath)) {
    return { kind: "not found" };
  }
  const pathname = `/${requestPath.slice(sitePath.length)}`;
  const filePath = decodeURIComponent(pathname);
  if (pathname.endsWith("/")) {
    return fileOrNotFoundPage(`${filePath}index.html`, folder);
  }
  return folder.isFolder(filePath)
    ? { kind: "redirect", location: `${requestPath}/` }
    : fileOrNotFoundPage(filePath, folder);
}
