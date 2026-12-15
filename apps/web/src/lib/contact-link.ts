/**
 * The one place that decides where "Message us" goes: WhatsApp if a number is
 * set in Settings → Contact, else the Facebook page (Messenger), else Instagram.
 * Pure, so it works in server and client components alike.
 */

export interface ContactChannels {
  whatsapp?: string | null;
  facebook?: string | null;
  instagram?: string | null;
}

export interface ContactLink {
  href: string;
  /** Where the link goes, for screen readers and small print ("WhatsApp"). */
  channel: "WhatsApp" | "Messenger" | "Instagram";
  /** Accessible name for the link, e.g. "Message us on WhatsApp". */
  label: string;
}

/** Used when settings are not available (e.g. the error page). */
export const FALLBACK_INSTAGRAM = "https://www.instagram.com/eat_salora";

function messengerHref(facebook: string): string {
  // facebook.com/<page> → m.me/<page> opens a Messenger chat directly.
  try {
    const url = new URL(facebook);
    const page = url.pathname.split("/").filter(Boolean)[0];
    if (/(^|\.)facebook\.com$/.test(url.hostname) && page && page !== "profile.php") return `https://m.me/${page}`;
  } catch {
    /* not a full URL: fall through */
  }
  return facebook;
}

export function contactLink(contact: ContactChannels | null | undefined): ContactLink {
  const whatsapp = contact?.whatsapp?.replace(/\D/g, "");
  if (whatsapp) return { href: `https://wa.me/${whatsapp}`, channel: "WhatsApp", label: "Message us on WhatsApp" };
  const facebook = contact?.facebook?.trim();
  if (facebook) return { href: messengerHref(facebook), channel: "Messenger", label: "Message us on Messenger" };
  const instagram = contact?.instagram?.trim() || FALLBACK_INSTAGRAM;
  return { href: instagram, channel: "Instagram", label: "Message us on Instagram" };
}
