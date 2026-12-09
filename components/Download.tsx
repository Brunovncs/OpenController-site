import type { ReactNode } from "react";
import { formatSize, platformsFor, type Asset, type Os, type Platform, type Release } from "@/lib/github";
import { BUILD_URL, LATEST_URL, RELEASES_URL } from "@/lib/site";
import { ArrowIcon, DownloadIcon } from "./icons";
import { t } from "@/lib/i18n-server";
import { fmt, rich } from "@/lib/text";
import { CopyButton } from "./CopyButton";
import { FirstRun } from "./FirstRun";
import { LocalLink } from "./LocalLink";
import { TextLink } from "./TextLink";

/**
 * Each build's button label in the downloads list. Its name and the question that offers it next
 * to the main button are in home.download.platforms.
 */
export const PLATFORM_SHORT: Record<Platform, string> = {
  "windows-x64": "Windows x64",
  "windows-arm64": "Windows ARM",
  "linux-x64": "Linux x64",
  "linux-arm64": "Linux ARM",
  "macos-universal": "macOS",
  "macos-arm64": "macOS Apple silicon",
  "macos-x64": "macOS Intel",
};

function fileKind(name: string) {
  if (name.endsWith("-setup.exe")) return "installer";
  return name.endsWith(".tar.gz") ? "tar.gz" : name.split(".").pop() ?? "";
}

const osOf = (p: Platform): Os => (p.startsWith("windows") ? "windows" : p.startsWith("linux") ? "linux" : "mac");

/**
 * A build's SHA-256, shortened, with a button that copies all of it and the command that checks the
 * downloaded file. Without a digest from GitHub, a link to the release's .sha256 file.
 */
export function Checksum({ platform, asset, className = "" }: { platform: Platform; asset: Asset; className?: string }) {
  const m = t().home.download;
  const hash = asset.sha256;
  if (!hash) {
    return asset.shaUrl ? (
      <p className={className}>
        <a href={asset.shaUrl} className="underline decoration-line-strong underline-offset-4 hover:text-fg">
          SHA-256
        </a>
      </p>
    ) : null;
  }
  const cmd = osOf(platform) === "windows" ? `Get-FileHash ${asset.name}` : `shasum -a 256 ${asset.name}`;
  return (
    <div className={`font-mono text-[11.5px] leading-relaxed text-faint ${className}`}>
      <p className="inline-flex items-center gap-1.5">
        <span>SHA-256</span>
        <span title={hash} className="text-muted">
          {hash.slice(0, 8)}…{hash.slice(-8)}
        </span>
        <CopyButton text={hash} label={m.copy} done={m.copied} ev="checksum" evLabel={asset.name} />
      </p>
      <p className="break-all">{rich(m.verify, { c: (c) => <code className="text-muted">{c}</code> }, { cmd })}</p>
    </div>
  );
}

/** What to say when a platform has no build in the latest release. */
export function MissingBuild({ platform, release }: { platform: Platform; release: Release }) {
  const m = t().home.download;
  return <>{fmt(m.missing, { os: m.platforms[platform].name, version: release.version })}</>;
}

function Primary({ platform, release, children }: { platform: Platform; release: Release | null; children?: ReactNode }) {
  const m = t().home.download;

  if (!release) {
    return (
      <div>
        <a href={LATEST_URL} target="_blank" rel="noopener noreferrer" className="btn btn-primary h-12 px-5 text-[15px]">
          <DownloadIcon width={18} height={18} />
          {m.github}
        </a>
        <p className="mt-3 text-[13px] text-faint">
          {m.githubDown}
        </p>
      </div>
    );
  }

  const asset = release.assets[platform];
  if (!asset) {
    return (
      <div>
        <div className="flex h-12 items-center gap-3 rounded-xl border border-dashed border-line-strong px-5 text-[15px] text-muted">
          <span className="size-1.5 rounded-full bg-warn" aria-hidden />
          <MissingBuild platform={platform} release={release} />
        </div>
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted">
          <a href={BUILD_URL} target="_blank" rel="noopener noreferrer" className="underline decoration-line-strong underline-offset-4 hover:text-fg hover:decoration-fg">
            {m.build}
          </a>
          <a href={RELEASES_URL} target="_blank" rel="noopener noreferrer" className="underline decoration-line-strong underline-offset-4 hover:text-fg hover:decoration-fg">
            {m.releases}
          </a>
        </p>
        {children}
      </div>
    );
  }

  const panel = (
    <div className="mt-4 max-w-[27rem] rounded-xl border border-line bg-white/[0.02] p-4 text-left text-[13.5px] leading-relaxed text-muted">
      <p>{t().home.platforms[osOf(platform)].firstRun}</p>
      <Checksum platform={platform} asset={asset} className="mt-3" />
    </div>
  );

  return (
    <FirstRun panel={panel}>
      <a href={asset.url} data-download className="btn btn-primary h-12 px-5 text-[15px]">
        <DownloadIcon width={18} height={18} />
        {fmt(m.for, { os: m.platforms[platform].name })}
      </a>
      <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[12px] text-faint">
        <span>
          {release.version} · {fileKind(asset.name)} · {formatSize(asset.size)}
        </span>
        <span aria-hidden>·</span>
        <LocalLink path={`/changelog#v${release.version}`} className="underline decoration-line-strong underline-offset-4 hover:text-fg">
          {m.whatsNew}
        </LocalLink>
      </p>
      {children}
    </FirstRun>
  );
}

function OtherArch({ platform, release }: { platform: Platform; release: Release | null }) {
  const asset = release?.assets[platform];
  const m = t().home.download;
  return (
    <p className="mt-2 text-[13px] text-muted">
      {m.platforms[platform].ask}{" "}
      {asset ? (
        <TextLink href={asset.url}>{fmt(m.for, { os: m.platforms[platform].name })}</TextLink>
      ) : release ? (
        <MissingBuild platform={platform} release={release} />
      ) : (
        <a href={LATEST_URL} target="_blank" rel="noopener noreferrer" className="text-fg underline decoration-line-strong underline-offset-4">
          GitHub
        </a>
      )}
    </p>
  );
}

/**
 * One system's download. With two builds (ARM and x64), <html data-arch> picks the main one and the
 * other is offered under it.
 */
function OsDownload({ os, release }: { os: Os; release: Release | null }) {
  const builds = platformsFor(os, release);
  if (builds.length === 1) return <Primary platform={builds[0]} release={release} />;
  const arm = builds.find((p) => p.endsWith("-arm64")) ?? builds[0];
  const x64 = builds.find((p) => p !== arm) ?? builds[1];
  return (
    <>
      <div className="arch-variant" data-for="arm64">
        <Primary platform={arm} release={release}>
          <OtherArch platform={x64} release={release} />
        </Primary>
      </div>
      <div className="arch-variant" data-for="x64">
        <Primary platform={x64} release={release}>
          <OtherArch platform={arm} release={release} />
        </Primary>
      </div>
    </>
  );
}

/** The download that already knows the visitor's system, from <html data-os/data-arch>. */
export function Download({ release, platformsHref = "#platforms" }: { release: Release | null; platformsHref?: string }) {
  const m = t().home.download;
  return (
    <div>
      <div className="os-variant" data-for="windows">
        <OsDownload os="windows" release={release} />
      </div>
      <div className="os-variant" data-for="linux">
        <OsDownload os="linux" release={release} />
      </div>
      <div className="os-variant" data-for="mac">
        <OsDownload os="mac" release={release} />
      </div>
      <div className="os-variant" data-for="other">
        <a href={platformsHref} className="btn btn-primary h-12 px-5 text-[15px]">
          {m.any}
          <ArrowIcon />
        </a>
        <p className="mt-3 text-[13px] text-faint">
          {m.phone}
        </p>
      </div>
    </div>
  );
}
