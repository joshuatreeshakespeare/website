import { hugo as hugoRelease } from "../harness/hugo-release.ts";
import { pinnedBinary, pinnedVersionFile } from "../harness/pinned-binary.ts";

await pinnedBinary(hugoRelease, await pinnedVersionFile(hugoRelease).text());
