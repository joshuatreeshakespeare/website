import type { Git } from "./changed-paths.ts";

export const git: Git = (args) => Bun.$`git ${args}`.text();
