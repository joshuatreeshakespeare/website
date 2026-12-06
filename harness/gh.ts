export type Gh = (args: string[]) => Promise<string>;

export const gh: Gh = (args) => Bun.$`gh ${args}`.text();
