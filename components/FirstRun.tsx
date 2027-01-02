import type { Asset, Os, Platform, Release } from "@/lib/github";
import { WINGET_ID, WINGET_LIVE, WINGET_VERSION } from "@/lib/site";
import { t } from "@/lib/i18n-server";
import { fmt, rich } from "@/lib/text";
import { CopyButton } from "./CopyButton";
import { LocalLink } from "./LocalLink";

export const osOf = (p: Platform): Os => (p.startsWith("windows") ? "windows" : p.startsWith("linux") ? "linux" : "mac");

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

/** The winget command, marked as coming until the package is in winget's repository, and with the version it installs while that is not the last one. */
function Winget({ latest, className = "" }: { latest: string; className?: string }) {
  const m = t().home.download;
  const cmd = `winget install ${WINGET_ID}`;
  return (
    <p className={`break-all text-left font-mono text-[11.5px] leading-relaxed text-faint ${className}`}>
      {rich(m.winget, { c: (c) => <code className="text-muted">{c}</code> }, { cmd })}{" "}
      {WINGET_LIVE ? (
        <>
          <span className="inline-block align-middle">
            <CopyButton text={cmd} label={m.copyCommand} done={m.copied} ev="winget" />
          </span>
          {WINGET_VERSION !== latest && <span className="block font-sans">{fmt(m.wingetVersion, { version: WINGET_VERSION })}</span>}
        </>
      ) : (
        <span className="inline-block whitespace-nowrap rounded-full border border-line px-2 py-px align-middle font-sans text-[11px] text-muted">
          {m.soon}
        </span>
      )}
    </p>
  );
}

/**
 * What to know before running a download, shown under its button once it is clicked: what the
 * first start looks like (on Windows, why SmartScreen warns), the file's SHA-256, the winget command
 * and the release on GitHub it comes from.
 */
export function FirstRun({ platform, asset, release }: { platform: Platform; asset: Asset; release: Release }) {
  const m = t().home.download;
  const os = osOf(platform);
  const link = "underline decoration-line-strong underline-offset-4 hover:text-fg hover:decoration-fg";
  return (
    <div className="mt-4 max-w-[27rem] rounded-xl border border-line bg-white/[0.02] p-4 text-left text-[13.5px] leading-relaxed text-muted">
      <p>{os === "windows" ? m.smartscreen : t().home.platforms[os].firstRun}</p>
      <Checksum platform={platform} asset={asset} className="mt-3" />
      {os === "windows" && <Winget latest={release.version} className="mt-2" />}
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
        <a href={release.url} target="_blank" rel="noopener noreferrer" className={link}>
          {fmt(m.release, { version: release.version })}
        </a>
        {os === "windows" && (
          <LocalLink path="/code-signing" className={link}>
            {t().home.footer.codeSigning}
          </LocalLink>
        )}
      </p>
    </div>
  );
}
