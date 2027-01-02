export const REPO = "Brunovncs/OpenController";
export const REPO_URL = `https://github.com/${REPO}`;
export const RELEASES_URL = `${REPO_URL}/releases`;
export const LATEST_URL = `${REPO_URL}/releases/latest`;
export const ISSUES_URL = `${REPO_URL}/issues`;
export const LICENSE_URL = `${REPO_URL}/blob/main/LICENSE`;
export const BUILD_URL = `${REPO_URL}#building-and-testing`;
/** The package id in winget. WINGET_LIVE turns on once microsoft/winget-pkgs has accepted it; until then the command shows as coming soon. */
export const WINGET_ID = "Brunovncs.OpenController";
export const WINGET_LIVE = true;
/** The version winget installs, shown beside the command while it is behind the last release. Change it when winget-pkgs merges a new one. */
export const WINGET_VERSION = "1.0.2";
/** Turns on with the first release SignPath signed: the code signing policy then drops its note that the installers are not signed yet. */
export const SIGNING_LIVE = false;
export const OFFICIAL_DOMAIN = "opencontroller.com.br";
export const TWITTER_URL = "https://x.com/zenorev";
export const COFFEE_URL = "https://buymeacoffee.com/brunovncs";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? `https://${OFFICIAL_DOMAIN}`).replace(/\/$/, "");
