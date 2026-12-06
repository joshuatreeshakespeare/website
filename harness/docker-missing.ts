import type { OperatingSystem } from "./platform.ts";

const installDocker: Partial<Record<OperatingSystem, string>> = {
  darwin: "Run `brew bundle` to install Colima and Docker, then `colima start --disk 20`.",
  linux: "Install Docker Engine and start it.",
};

export function dockerMissingMessage(os: OperatingSystem): string {
  const installSteps = installDocker[os];
  return [
    "act runs the workflow in Docker, and Docker doesn't answer.",
    ...(installSteps === undefined ? [] : [installSteps]),
    "See docs/agents/running-workflows-locally.md.",
  ].join(" ");
}
