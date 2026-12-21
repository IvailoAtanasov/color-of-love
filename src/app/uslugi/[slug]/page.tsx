import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { bookingPolicy, services, site } from "@/content/site";
import { jsonLdHtml, serviceJsonLd } from "@/lib/structured-data";

/** Services whose price and time are set after a consultation and a deposit. */
const NEEDS_DEPOSIT = new Set(["lightening", "bleaching", "color-correction"]);

const withDetails = services.filter((s) => s.details);
const find = (slug: string) => withDetails.find((s) => s.details!.slug === slug);

export function generateStaticParams() {
  return withDetails.map((s) => ({ slug: s.details!.slug }));
}

export async function generateMetadata({ params }: PageProps<"/uslugi/[slug]">): Promise<Metadata> {
  const s = find((await params).slug);
  if (!s) return {};
  const d = s.details!;
  const path = `/uslugi/${d.slug}`;
  return {
    title: d.seoTitle,
    description: d.seoDescription,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "bg_BG",
      siteName: site.name,
      url: path,
      title: d.seoTitle,
      description: d.seoDescription,
      images: d.image
        ? [{ url: d.image.src, width: d.image.width, height: d.image.height, alt: d.image.alt }]
        : [{ url: "/images/hero.jpg", width: 2184, height: 1284, alt: `Интериорът на ${site.name}` }],
    },
  };
}

export default async function ServicePage({ params }: PageProps<"/uslugi/[slug]">) {
  const s = find((await params).slug);
  if (!s) notFound();
  const d = s.details!;
  const bookHref = `/?usluga=${s.id}#chasove`;
  const others = withDetails.filter((o) => o.id !== s.id);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(serviceJsonLd(s))} />
      <Header base="/" />
      <main>
        {/* Heading */}
        <section
          data-nav-theme="dark"
          className="bg-[radial-gradient(ellipse_70%_90%_at_30%_30%,#4a3428_0%,#2e2019_65%,#1e140f_100%)] px-5 pb-16 pt-[120px] text-cashmere sm:px-[6vw] sm:pb-24 sm:pt-[170px]"
        >
          <div className="mx-auto max-w-[1180px]">
            <nav aria-label="Навигационна пътека" className="text-xs uppercase tracking-[0.18em] text-latte">
              <ol className="flex flex-wrap items-center gap-2">
                <li>
                  <Link href="/" className="link-underline">Начало</Link>
                </li>
                <li aria-hidden="true">/</li>
                <li>
                  <Link href="/#services" className="link-underline">Услуги</Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-cashmere">{s.title}</li>
              </ol>
            </nav>
            <h1 className="mt-6 max-w-[820px] font-display text-[clamp(40px,8vw,84px)] font-medium leading-[0.95] tracking-[-0.02em] text-[#f5ede3]">
              {d.heading}
            </h1>
            <p className="mt-6 max-w-[680px] text-lg leading-relaxed text-latte sm:text-xl">{d.intro}</p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href={bookHref}
                className="rounded-full bg-cashmere px-7 py-4 text-xs font-bold uppercase tracking-[0.22em] text-espresso transition-colors hover:bg-[#e8b08f]"
              >
                Запази час
              </a>
              <a href={site.phoneHref} className="link-underline text-sm text-cashmere">
                или се обади: {site.phone}
              </a>
            </div>
          </div>
        </section>

        {/* Text and price list */}
        <section data-nav-theme="light" className="px-5 py-16 sm:px-[6vw] sm:py-24">
          <div className="mx-auto grid max-w-[1180px] gap-12 lg:grid-cols-[1fr_400px] lg:gap-20">
            <div className="space-y-10">
              {d.image && (
                <Image
                  src={d.image.src}
                  alt={d.image.alt}
                  width={d.image.width}
                  height={d.image.height}
                  sizes="(max-width: 1024px) 100vw, 700px"
                  className="h-auto w-full rounded-3xl"
                />
              )}
              {d.body.map((p, i) => (
                <div key={i}>
                  {p.title && (
                    <h2 className="font-display text-[clamp(28px,4vw,40px)] font-medium leading-tight text-espresso">
                      {p.title}
                    </h2>
                  )}
                  <p className="mt-3 text-[17px] leading-[1.75] text-cocoa">{p.text}</p>
                </div>
              ))}
            </div>

            <aside aria-labelledby="prices" className="lg:sticky lg:top-28 lg:self-start">
              <div className="rounded-3xl bg-espresso p-6 text-cashmere sm:p-8">
                <h2 id="prices" className="font-display text-3xl font-semibold">
                  Цени – {s.title}
                </h2>
                {s.subtitle && <p className="mt-1 text-xs text-latte">{s.subtitle}</p>}
                <table className="mt-5 w-full text-sm">
                  <thead className="sr-only">
                    <tr>
                      <th>Услуга</th>
                      <th>Цена</th>
                      <th>Време</th>
                    </tr>
                  </thead>
                  <tbody>
                    {s.items.map((it) => (
                      <tr key={it.name} className="border-b border-cashmere/10 align-baseline">
                        <td className="py-2.5 pr-3">{it.name}</td>
                        <td className="whitespace-nowrap py-2.5 text-right font-bold text-[#f0c3a6]">{it.price}</td>
                        <td className="whitespace-nowrap py-2.5 pl-3 text-right text-latte">{it.time ?? ""}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {s.note && <p className="mt-4 text-xs leading-relaxed text-latte">{s.note}</p>}
                {NEEDS_DEPOSIT.has(s.id) && (
                  <p className="mt-4 text-xs leading-relaxed text-latte">
                    <strong className="text-cashmere">{bookingPolicy.title}</strong> {bookingPolicy.text}
                  </p>
                )}
                <a
                  href={bookHref}
                  className="mt-6 flex items-center justify-between border-t border-cashmere/20 pt-4 text-[11px] uppercase tracking-[0.25em]"
                >
                  Запази час
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#E8B08F" strokeWidth="1.6" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </a>
              </div>
            </aside>
          </div>
        </section>

        {/* Questions */}
        <section data-nav-theme="light" aria-labelledby="faq" className="bg-cashmere-deep px-5 py-16 sm:px-[6vw] sm:py-24">
          <div className="mx-auto max-w-[860px]">
            <h2 id="faq" className="font-display text-[clamp(32px,5vw,52px)] font-medium leading-tight text-espresso">
              Често задавани въпроси
            </h2>
            <div className="mt-8 divide-y divide-espresso/15 border-y border-espresso/15">
              {d.faq.map((f) => (
                <details key={f.q} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-semibold text-espresso">
                    {f.q}
                    <span aria-hidden="true" className="text-2xl text-terra transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-[16px] leading-[1.7] text-cocoa">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Other services */}
        <section data-nav-theme="light" className="px-5 py-16 sm:px-[6vw]">
          <div className="mx-auto flex max-w-[1180px] flex-wrap items-center gap-x-8 gap-y-4">
            <span className="eyebrow text-cocoa">Още услуги</span>
            {others.map((o) => (
              <Link key={o.id} href={`/uslugi/${o.details!.slug}`} className="link-underline font-display text-2xl text-espresso">
                {o.details!.heading}
              </Link>
            ))}
            <Link href="/#services" className="link-underline font-display text-2xl text-terra">
              Всички услуги и цени
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
