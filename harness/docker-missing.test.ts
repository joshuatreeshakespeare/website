import { describe, expect, test } from "bun:test";
import { dockerMissingMessage } from "./docker-missing.ts";

describe("dockerMissingMessage", () => {
  test("tells a Mac how to get Docker answering with Colima", () => {
    const message = dockerMissingMessage("darwin");

    expect(message).toBe(
      "act runs the workflow in Docker, and Docker doesn't answer. Run `brew bundle` to install Colima and Docker, then `colima start --disk 20`. See docs/agents/running-workflows-locally.md.",
    );
  });

  test("tells Linux how to get Docker answering with Docker Engine", () => {
    const message = dockerMissingMessage("linux");

    expect(message).toBe(
      "act runs the workflow in Docker, and Docker doesn't answer. Install Docker Engine and start it. See docs/agents/running-workflows-locally.md.",
    );
  });

  test("points another platform to the docs page", () => {
    const message = dockerMissingMessage("win32");

    expect(message).toBe(
      "act runs the workflow in Docker, and Docker doesn't answer. See docs/agents/running-workflows-locally.md.",
    );
  });
});
