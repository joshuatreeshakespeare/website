export type OperatingSystem = NodeJS.Platform;

export type Platform = { os: OperatingSystem; arch: NodeJS.Architecture };

export type PlatformName = `${OperatingSystem} ${NodeJS.Architecture}`;

export function platformName({ os, arch }: Platform): PlatformName {
  return `${os} ${arch}`;
}

export function currentPlatform(): Platform {
  return { os: process.platform, arch: process.arch };
}
