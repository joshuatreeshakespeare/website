const bandTitleClass = "band-title";

export function unshownBandLooks(stylesheet: string, shownBandClasses: string[]): string[] {
  const definedClasses = new Set([...stylesheet.matchAll(/\.band-[a-z-]+/g)].map((match) => match[0].slice(1)));
  return [...definedClasses]
    .filter((bandClass) => bandClass !== bandTitleClass && !shownBandClasses.includes(bandClass))
    .map((bandClass) => bandClass.replace(/^band-/, ""));
}
