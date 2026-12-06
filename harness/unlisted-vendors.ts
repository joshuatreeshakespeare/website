import { actConfig, findActions, findAddresses, findRunnerImages } from "./vendor-references.ts";
import type { Vendor } from "./vendors.ts";

export type ScannedFile = { path: string; contents: string };

const localOrExampleHosts = ["localhost", "127.0.0.1", "example.com", "example.org", "example.net"];

function hostOf(address: string): string {
  return (/^https?:\/\/([a-z0-9.-]+)/i.exec(address)?.[1] ?? "").toLowerCase();
}

function publisherOf(action: string): string {
  return action.split("/")[0] as string;
}

function registryOf(image: string): string {
  const [first = "", ...rest] = image.split("/");
  return rest.length > 0 && /[.:]/.test(first) ? first : "docker.io";
}

function isWorkflow(path: string): boolean {
  return path.startsWith(".github/workflows/");
}

function unlistedAddresses({ path, contents }: ScannedFile, listedHosts: Set<string>): string[] {
  return findAddresses(contents)
    .filter((address) => !listedHosts.has(hostOf(address)))
    .map((address) => `${path}: reaches ${address}, whose host ${hostOf(address)} VENDORS.md doesn't list`);
}

function unlistedActions({ path, contents }: ScannedFile, listedPublishers: Set<string>): string[] {
  if (!isWorkflow(path)) return [];
  return findActions(contents)
    .filter((action) => !listedPublishers.has(publisherOf(action)))
    .map(
      (action) => `${path}: uses the Action ${action}, whose publisher ${publisherOf(action)} VENDORS.md doesn't list`,
    );
}

function unlistedRunnerImages({ path, contents }: ScannedFile, listedHosts: Set<string>): string[] {
  if (path !== actConfig) return [];
  return findRunnerImages(contents)
    .filter((image) => !listedHosts.has(registryOf(image)))
    .map((image) => `${path}: pulls the image ${image}, whose registry ${registryOf(image)} VENDORS.md doesn't list`);
}

export function findUnlistedVendors(files: ScannedFile[], vendors: Vendor[], siteAddress: string): string[] {
  const listedHosts = new Set([
    ...localOrExampleHosts,
    hostOf(siteAddress),
    ...vendors.flatMap((vendor) => vendor.hosts),
  ]);
  const listedPublishers = new Set(vendors.flatMap((vendor) => vendor.actionPublishers));
  return files.flatMap((file) => [
    ...unlistedAddresses(file, listedHosts),
    ...unlistedActions(file, listedPublishers),
    ...unlistedRunnerImages(file, listedHosts),
  ]);
}
