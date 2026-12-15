import Image from "next/image";
import Link from "next/link";
import { Container } from "@salora/ui/components/container";
import type { SiteSettingsView } from "@salora/cms/queries";

const HEADING = "mb-4 text-eyebrow text-white";
// py-2.5 gives each link a 44px-ish tap target; the white outline keeps keyboard focus visible on deep green.
const LINK =
  "block w-fit rounded-chip py-2.5 text-small text-white/75 transition-colors hover:text-white focus-visible:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export function SiteFooter({ settings, media }: SiteSettingsView) {
  const { brand, footer, contact, navigation } = settings;
  const logo = (brand.logoOnDark && media[brand.logoOnDark]) || (brand.logo && media[brand.logo]) || undefined;
  const invertLogo = !brand.logoOnDark;
  const socials = [
    { label: "Instagram", href: contact.instagram },
    { label: "Facebook", href: contact.facebook },
  ].filter((s) => s.href);

  return (
    <footer className="bg-deep pt-16 pb-10 text-white/75">
      <Container className="grid gap-12 md:grid-cols-[2fr_1fr_1fr]">
        <div className="max-w-sm">
          {logo ? (
            <Image
              src={logo.url}
              alt={brand.name}
              width={logo.width ?? 300}
              height={logo.height ?? 100}
              sizes="160px"
              className={invertLogo ? "h-9 w-auto brightness-0 invert" : "h-9 w-auto"}
            />
          ) : (
            <p className="text-heading text-white">{brand.name}</p>
          )}
          {brand.tagline ? <p className="mt-5 text-subheading text-white">{brand.tagline}</p> : null}
          {footer.about ? <p className="mt-2 text-small text-white/75">{footer.about}</p> : null}
        </div>

        <nav aria-label="Footer">
          <p className={HEADING}>Explore</p>
          {navigation.items.map((item) => (
            <Link key={item.href} href={item.href} className={LINK}>
              {item.label}
            </Link>
          ))}
          <Link href="/account" className={LINK}>
            My SALORA
          </Link>
        </nav>

        <div>
          <p className={HEADING}>Contact</p>
          {contact.area ? <p className="py-2.5 text-small text-white/75">{contact.area}</p> : null}
          {contact.phone ? <a className={LINK} href={`tel:${contact.phone}`}>{contact.phone}</a> : null}
          {contact.email ? <a className={LINK} href={`mailto:${contact.email}`}>{contact.email}</a> : null}
          {contact.whatsapp ? (
            <a className={LINK} href={`https://wa.me/${contact.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          ) : null}
          {socials.map((s) => (
            <a key={s.label} className={LINK} href={s.href} target="_blank" rel="noopener noreferrer">
              {s.label}
            </a>
          ))}
        </div>
      </Container>

      {footer.notices.length || footer.copyright ? (
        <Container className="mt-12">
          <div className="space-y-1 border-t border-white/15 pt-8">
            {footer.notices.map((n) => (
              <p key={n.text} className="text-caption text-white/60">
                {n.text}
              </p>
            ))}
            {footer.copyright ? <p className="pt-3 text-caption text-white/60">{footer.copyright}</p> : null}
          </div>
        </Container>
      ) : null}
    </footer>
  );
}
