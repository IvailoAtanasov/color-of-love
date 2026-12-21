import { site } from "@/content/site";
import { BookingForm } from "./BookingForm";
import { LocationMap } from "./LocationMap";

const details: { label: string; lines: readonly string[]; href?: string }[] = [
  { label: "Адрес", lines: site.addressLines },
  { label: "Телефон", lines: [site.phone], href: site.phoneHref },
  { label: "Работно време", lines: site.hoursLines },
];

export function Contact() {
  return (
    <section id="contact" data-nav-theme="light" className="bg-cashmere-deep px-6 pb-16 pt-36 sm:px-8">
      <div className="mx-auto max-w-[1320px]">
        <div className="flex flex-wrap items-center justify-between gap-12">
          <div>
            <p className="eyebrow mb-8 text-cocoa">(06) Контакти</p>
            <h2 className="font-display text-[clamp(56px,11vw,190px)] font-medium leading-[0.85] tracking-[-0.03em]">
              Ела да
              <br />
              <em className="text-mocha">се видим.</em>
            </h2>
          </div>
          {/* The floating booking button parks here. */}
          <div id="contact-booking-slot" aria-hidden="true" className="hidden size-[220px] shrink-0 md:block" />
        </div>

        <div className="mt-24 grid gap-14 lg:grid-cols-[1fr_minmax(0,520px)]">
          <dl className="grid content-start gap-8 text-[15px] leading-relaxed sm:grid-cols-2">
            {details.map((d) => (
              <div key={d.label}>
                <dt className="mb-1.5 text-xs uppercase tracking-[0.25em] text-cocoa">{d.label}</dt>
                <dd>
                  {d.href ? (
                    <a href={d.href} className="link-underline">
                      {d.lines.join(" ")}
                    </a>
                  ) : (
                    d.lines.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))
                  )}
                </dd>
              </div>
            ))}
            <div>
              <dt className="mb-1.5 text-xs uppercase tracking-[0.25em] text-cocoa">Социални мрежи</dt>
              <dd>
                <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="link-underline">
                  Instagram {site.instagramHandle}
                </a>
                <br />
                <a href={site.facebook} target="_blank" rel="noopener noreferrer" className="link-underline">
                  Facebook {site.facebookHandle}
                </a>
              </dd>
            </div>
          </dl>
          <BookingForm />
        </div>

        <LocationMap />
      </div>
    </section>
  );
}
