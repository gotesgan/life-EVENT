import { ExternalLink, Lock, Mail, MessageCircle } from 'lucide-react';

import type { ListingContactView } from '@/server/dto/listing.dto';

/**
 * The identity panel in the profile's right rail.
 *
 * The product rule is that a visitor must send an enquiry before the trading
 * name and any contact channel are shown — the enquiry is what the marketplace
 * exists to capture, and a visible phone number turns the page into classifieds
 * with no attributable lead.
 *
 * So this card has exactly two states:
 *
 * - **withheld** (the default) — the anonymous name, a lock and an explanation
 *   of what unlocks it. No channel is rendered, and the server DTO carries no
 *   channel values to render.
 * - **unlocked** — the real name and whichever channels the business chose to
 *   publish. A phone number is shown as plain text, never a `tel:` action, so it
 *   stays available without becoming the path of least resistance.
 */
export function ContactCard({
  contact,
  listingName,
  hidden,
  footnote,
}: {
  contact: ListingContactView;
  listingName: string;
  hidden: boolean;
  footnote?: string;
}) {
  const hasChannel = Boolean(contact.phone || contact.email || contact.whatsapp || contact.website);

  return (
    <div className="border border-border bg-card p-5 shadow-card">
      {hidden ? (
        <>
          <h2 className="flex items-center gap-2 font-serif text-xl tracking-[-0.015em]">
            <Lock className="size-4 text-subtle" aria-hidden />
            Name &amp; contact details
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            They appear here as soon as you send the enquiry below.
          </p>
        </>
      ) : (
        <h2 className="font-serif text-xl tracking-[-0.015em]">Contact {listingName}</h2>
      )}

      {footnote ? <p className="mt-2 text-xs text-subtle">{footnote}</p> : null}

      {contact.message && !hidden ? (
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{contact.message}</p>
      ) : null}

      {hasChannel ? (
        <dl className="mt-4 flex flex-col gap-3 border-t border-border pt-4">
          {contact.phone ? (
            <div>
              <dt className="font-mono text-[9px] tracking-[0.12em] text-subtle uppercase">
                Phone
              </dt>
              <dd className="mt-0.5 text-sm">{contact.phone}</dd>
            </div>
          ) : null}

          {contact.email ? (
            <div>
              <dt className="flex items-center gap-1 font-mono text-[9px] tracking-[0.12em] text-subtle uppercase">
                <Mail className="size-3" aria-hidden /> Email
              </dt>
              <dd className="mt-0.5 text-sm">
                <a href={`mailto:${contact.email}`} className="underline-offset-4 hover:underline">
                  {contact.email}
                </a>
              </dd>
            </div>
          ) : null}

          {contact.whatsapp ? (
            <div>
              <dt className="flex items-center gap-1 font-mono text-[9px] tracking-[0.12em] text-subtle uppercase">
                <MessageCircle className="size-3" aria-hidden /> WhatsApp
              </dt>
              <dd className="mt-0.5 text-sm">
                <a
                  href={`https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline-offset-4 hover:underline"
                >
                  {contact.whatsapp}
                </a>
              </dd>
            </div>
          ) : null}

          {contact.website ? (
            <div>
              <dt className="flex items-center gap-1 font-mono text-[9px] tracking-[0.12em] text-subtle uppercase">
                <ExternalLink className="size-3" aria-hidden /> Website
              </dt>
              <dd className="mt-0.5 text-sm">
                <a
                  href={contact.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline-offset-4 hover:underline"
                >
                  {contact.website}
                </a>
              </dd>
            </div>
          ) : null}
        </dl>
      ) : !hidden ? (
        <p className="mt-3 text-sm text-muted-foreground">
          {contact.message ?? 'No contact channels published.'}
        </p>
      ) : null}
    </div>
  );
}
