import { IntroProvider } from "@/components/motion/IntroProvider";
import { Preloader } from "@/components/motion/Preloader";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Cursor } from "@/components/motion/Cursor";
import { Header } from "@/components/Header";
import { BookingFab } from "@/components/BookingFab";
import { Footer } from "@/components/Footer";
import { CookieBanner } from "@/components/analytics/CookieBanner";
import { Hero } from "@/components/sections/Hero";
import { Services } from "@/components/sections/Services";
import { About } from "@/components/sections/About";
import { Team } from "@/components/sections/Team";
import { Gallery } from "@/components/sections/Gallery";
import { Contact } from "@/components/sections/Contact";
import { site } from "@/content/site";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "BeautySalon",
  name: `${site.name} ${site.owner}`,
  description: site.description,
  image: "/images/hero.jpg",
  telephone: site.phone,
  address: site.address,
  sameAs: [site.instagram, site.facebook],
};

export default function Home() {
  return (
    <IntroProvider>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Preloader />
      <SmoothScroll />
      <Cursor />
      <Header />
      <main>
        <Hero />
        <Services />
        <About />
        <Team />
        <Gallery />
        <Contact />
      </main>
      <Footer />
      <BookingFab />
      <CookieBanner />
    </IntroProvider>
  );
}
