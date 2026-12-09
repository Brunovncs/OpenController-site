import { describe, expect, it } from "vitest";
import { hasFeature, parseRelease, platformsFor, type ApiRelease } from "@/lib/github";
import v0913 from "./fixtures/release-v0.9.13.json";

// The assets of a real release, from `gh api repos/Brunovncs/OpenController/releases/tags/v0.9.13`.
// If the app's release workflow renames its files, this fails instead of the page saying "no build".
const release = parseRelease(v0913 as ApiRelease);

describe("parseRelease on v0.9.13", () => {
  it("reads the version", () => {
    expect(release.version).toBe("0.9.13");
    expect(release.publishedAt).toBe(v0913.published_at);
  });

  it("finds a build for every system the page offers", () => {
    expect(Object.keys(release.assets).sort()).toEqual(["linux-arm64", "linux-x64", "macos-universal", "windows-arm64", "windows-x64"]);
  });

  it("offers the Windows installer, not the zip", () => {
    expect(release.assets["windows-x64"]?.name).toBe("open-controller-0.9.13-windows-x64-setup.exe");
    expect(release.assets["windows-arm64"]?.name).toBe("open-controller-0.9.13-windows-arm64-setup.exe");
  });

  it("links each build's checksum file and reads its digest", () => {
    for (const a of Object.values(release.assets)) {
      expect(a.shaUrl).toBe(`${a.url}.sha256`);
      expect(a.sha256).toMatch(/^[0-9a-f]{64}$/);
      expect(a.size).toBeGreaterThan(1_000_000);
    }
    expect(release.assets["windows-x64"]?.sha256).toBe("3d40d8f09b777c9836e4d4c182d3d54a54c1ce739e0731a6c8be8b32276f8f45");
  });

  it("leaves the digest out when GitHub has none", () => {
    const old = parseRelease({ ...v0913, assets: v0913.assets.map((a) => ({ ...a, digest: null })) } as ApiRelease);
    expect(old.assets["linux-x64"]?.sha256).toBeNull();
  });

  it("offers the Linux tarball, not the .deb or .rpm listed before it", () => {
    const packages = v0913.assets
      .filter((a) => a.name.endsWith(".tar.gz"))
      .flatMap((a) => [".deb", ".rpm"].map((ext) => ({ ...a, name: a.name.replace(".tar.gz", ext) })));
    const withPackages = parseRelease({ ...v0913, assets: [...packages, ...v0913.assets] } as ApiRelease);
    expect(withPackages.assets["linux-x64"]?.name).toBe("open-controller-0.9.13-linux-x64.tar.gz");
    expect(withPackages.assets["linux-arm64"]?.name).toBe("open-controller-0.9.13-linux-arm64.tar.gz");
  });

  it("picks the builds per system", () => {
    expect(platformsFor("windows", release)).toEqual(["windows-x64", "windows-arm64"]);
    expect(platformsFor("linux", release)).toEqual(["linux-x64", "linux-arm64"]);
    expect(platformsFor("mac", release)).toEqual(["macos-universal"]);
    expect(platformsFor("windows", null)).toEqual(["windows-x64"]);
  });
});

describe("hasFeature", () => {
  it("compares versions by number", () => {
    expect(hasFeature("0.8.11", "0.8.11")).toBe(true);
    expect(hasFeature("0.8.10", "0.8.11")).toBe(false);
    expect(hasFeature("0.10.0", "0.9.13")).toBe(true);
    expect(hasFeature("1.0.0", "0.8.0")).toBe(true);
    expect(hasFeature("0.7.9", "0.8.0")).toBe(false);
  });

  it("reads a pre-release by its numbers", () => {
    expect(hasFeature("0.9.0-beta.1", "0.9.0")).toBe(true);
    expect(hasFeature("0.8.99-rc", "0.9.0")).toBe(false);
  });

  it("says no without a version", () => {
    expect(hasFeature(null, "0.8.0")).toBe(false);
    expect(hasFeature(undefined, "0.8.0")).toBe(false);
    expect(hasFeature("", "0.8.0")).toBe(false);
  });
});
