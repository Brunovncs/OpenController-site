import type { ReactNode } from "react";
import { getLatestRelease, getStars } from "@/lib/github";
import { localePath } from "@/lib/i18n";
import { getLang, t } from "@/lib/i18n-server";
import { Dialogs } from "./Dialogs";
import { Footer } from "./Footer";
import { Header } from "./Header";

/**
 * What every page has around its content: the skip link, the header, the dialogs and the footer.
 * `path` is the page's English path, for the language menus; without it this is the home page,
 * whose section links need no way back. `request` adds the home page's "Ask for this controller".
 */
export async function SiteShell({ path, request, children }: { path?: string; request?: { appReports: boolean }; children: ReactNode }) {
  const [release, stars] = await Promise.all([getLatestRelease(), getStars()]);
  const version = release?.version ?? null;
  const lang = getLang();
  const home = path ? localePath(lang) : "";
  const m = t();
  return (
    <>
      <a href="#main" className="skip">
        {m.common.skip}
      </a>
      <Header stars={stars} version={version} path={path} home={home} />
      {children}
      <Dialogs
        lang={lang}
        version={version}
        contact={m.home.contactForm}
        request={request ? { c: m.home.request, appReports: request.appReports } : undefined}
      />
      <Footer version={version} path={path} home={home} />
    </>
  );
}
