export type Git = (args: string[]) => Promise<string>;

export const git: Git = (args) => Bun.$`git ${args}`.text();
