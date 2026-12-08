import type { ReactNode } from "react";

/** A link inside running text. Also for a button that reads as one. */
export const TEXT_LINK = "text-fg underline decoration-line-strong underline-offset-4 hover:decoration-fg";

/** `external` opens in a new tab. */
export function TextLink({ href, external, children }: { href: string; external?: boolean; children: ReactNode }) {
  return (
    <a href={href} className={TEXT_LINK} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {children}
    </a>
  );
}
