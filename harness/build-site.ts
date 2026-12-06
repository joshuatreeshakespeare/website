export async function buildSite(hugo: string, args: string[]): Promise<void> {
  const build = Bun.spawn([hugo, "build", "--panicOnWarning", "--cleanDestinationDir", ...args], {
    stdio: ["inherit", "inherit", "inherit"],
  });
  if ((await build.exited) !== 0) {
    throw new Error(`Hugo couldn't build the site with ${args.join(" ")}`);
  }
}
