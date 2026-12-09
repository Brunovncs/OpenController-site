/*
 * Opening the contact form and "Ask for this controller" from anywhere on a page. The dialogs
 * themselves load on the first open (components/Dialogs.tsx), so these stay tiny.
 */

export type ContactKind = "problem" | "idea" | "other";

/** What is known when the request dialog opens: what was searched, or what the controller test read. */
export type RequestDetail = { model?: string; ids?: string; browserId?: string; query?: string };

export const CONTACT_EVENT = "oc-contact";
export const REQUEST_EVENT = "oc-request";

export function openContact(kind: ContactKind = "problem") {
  window.dispatchEvent(new CustomEvent<ContactKind>(CONTACT_EVENT, { detail: kind }));
}

export function openRequest(detail: RequestDetail = {}) {
  window.dispatchEvent(new CustomEvent<RequestDetail>(REQUEST_EVENT, { detail }));
}
