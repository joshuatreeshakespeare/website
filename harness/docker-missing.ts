const installDocker: Record<string, string> = {
  darwin: "Run `brew bundle` to install Colima and Docker, then `colima start`.",
  linux: "Install Docker Engine and start it.",
};

export function dockerMissingMessage(os: string): string {
  const installSteps = installDocker[os];
  return [
    "act runs the workflow in Docker, and Docker doesn't answer.",
    ...(installSteps === undefined ? [] : [installSteps]),
    "See docs/agents/running-workflows-locally.md.",
  ].join(" ");
}
