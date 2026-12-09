"use client";

import { lazy, Suspense, useEffect, useState } from "react";
import { CONTACT_EVENT, REQUEST_EVENT, type ContactKind, type RequestDetail } from "@/lib/dialogs";
import type { Lang } from "@/lib/i18n";
import type { HomeMessages } from "@/messages/en/home";

const load = {
  contact: () => import("./ContactDialog"),
  request: () => import("./RequestDialog"),
};
// Offline, a dialog that can't load stays closed instead of taking the page down.
const orNothing = <T,>(p: Promise<{ default: T }>) => p.catch(() => ({ default: (() => null) as T }));
const ContactDialog = lazy(() => orNothing(load.contact()));
const RequestDialog = lazy(() => orNothing(load.request()));

type Props = {
  lang: Lang;
  version: string | null;
  contact: HomeMessages["contactForm"];
  /** The home page's "Ask for this controller", which other pages don't have. */
  request?: { c: HomeMessages["request"]; appReports: boolean };
};

/**
 * The page's dialogs, out of its first load: each one's code (and the dialog, form and animation
 * libraries under it) loads on its first openContact() or openRequest(), or a moment before, when
 * the pointer or the keyboard reaches a button marked data-dialog="contact" or "request".
 */
export function Dialogs({ lang, version, contact, request }: Props) {
  const [first, setFirst] = useState<{ contact?: ContactKind; request?: RequestDetail }>({});
  const hasRequest = !!request;

  useEffect(() => {
    const onContact = (e: Event) => setFirst((f) => (f.contact ? f : { ...f, contact: (e as CustomEvent<ContactKind>).detail ?? "problem" }));
    const onRequest = (e: Event) => setFirst((f) => (f.request ? f : { ...f, request: (e as CustomEvent<RequestDetail>).detail ?? {} }));
    const warm = (e: Event) => {
      const which = e.target instanceof Element ? e.target.closest("[data-dialog]")?.getAttribute("data-dialog") : null;
      if (which === "contact") void load.contact();
      else if (which === "request" && hasRequest) void load.request();
    };
    window.addEventListener(CONTACT_EVENT, onContact);
    if (hasRequest) window.addEventListener(REQUEST_EVENT, onRequest);
    document.addEventListener("pointerover", warm, { passive: true });
    document.addEventListener("focusin", warm);
    return () => {
      window.removeEventListener(CONTACT_EVENT, onContact);
      window.removeEventListener(REQUEST_EVENT, onRequest);
      document.removeEventListener("pointerover", warm);
      document.removeEventListener("focusin", warm);
    };
  }, [hasRequest]);

  return (
    <>
      <Suspense fallback={null}>{first.contact ? <ContactDialog lang={lang} version={version} c={contact} first={first.contact} /> : null}</Suspense>
      <Suspense fallback={null}>
        {request && first.request ? <RequestDialog lang={lang} c={request.c} appReports={request.appReports} first={first.request} /> : null}
      </Suspense>
    </>
  );
}
