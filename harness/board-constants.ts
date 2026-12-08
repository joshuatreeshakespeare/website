import type { BoardStatus } from "./board-snapshot.ts";

export const repository = { owner: "joshuatreeshakespeare", name: "website" };

export const repositorySlug = `${repository.owner}/${repository.name}`;

export const board = {
  number: 1,
  id: "PVT_kwDOFcaLmc4Bu38y",
  statusField: "PVTSSF_lADOFcaLmc4Bu38yzhs6W00",
};

export const statusOptions: Record<BoardStatus, string> = {
  "Not done": "745ee25b",
  Backlog: "2712a902",
  Ready: "cbe4a85a",
  "In progress": "4de943f8",
  "In review": "3beb01b0",
  "Ready for release": "455a1c68",
  Done: "200c43b9",
};

// GraphQL names the App without the "[bot]" suffix that REST adds, so both forms are the App.
export const boardApp = "jtsc-website-board";

export const readyLabels = ["ready-for-agent", "ready-for-human"];

export const movesManually = "moves-manually";
export const revivedLabel = "revived";
