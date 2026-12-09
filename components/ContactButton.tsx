"use client";

import type { ReactNode } from "react";
import { openContact, type ContactKind } from "@/lib/dialogs";

/** Opens the contact form; pointing at it starts loading the form. */
export function ContactButton({ kind = "problem", className, children }: { kind?: ContactKind; className?: string; children: ReactNode }) {
  return (
    <button type="button" data-dialog="contact" className={className} onClick={() => openContact(kind)}>
      {children}
    </button>
  );
}
