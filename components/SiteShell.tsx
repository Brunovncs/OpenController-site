import type { ReactNode } from "react";
import { getLatestRelease, getStars } from "@/lib/github";
import { localePath } from "@/lib/i18n";
import { getLang, t } from "@/lib/i18n-server";
import { ContactDialog } from "./ContactDialog";
import { Footer } from "./Footer";
import { Header } from "./Header";

/**
 * What every page has around its content: the skip link, the header, the contact dialog and the
 * footer. `path` is the page's English path, for the language menus; without it this is the home
 * page, whose section links need no way back.
 */
export async function SiteShell({ path, children }: { path?: string; children: ReactNode }) {
  const [release, stars] = await Promise.all([getLatestRelease(), getStars()]);
  const version = release?.version ?? null;
  const home = path ? localePath(getLang()) : "";
  return (
    <>
      <a href="#main" className="skip">
        {t().common.skip}
      </a>
      <Header stars={stars} version={version} path={path} home={home} />
      {children}
      <ContactDialog version={version} />
      <Footer version={version} path={path} home={home} />
    </>
  );
}
