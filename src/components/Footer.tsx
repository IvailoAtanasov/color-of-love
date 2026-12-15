import Image from "next/image";
import { site } from "@/content/site";
import { CookieSettingsButton } from "./analytics/CookieSettingsButton";

export function Footer() {
  return (
    <footer data-nav-theme="light" className="bg-cashmere-deep px-6 pb-8 sm:px-8">
      <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 border-t border-espresso/25 pt-6 text-[13px] text-cocoa">
        <span className="flex items-center gap-3.5">
          <Image src="/brand/logo-color.png" alt={site.name} width={74} height={72} />
          © {site.copyrightYear} {site.name} {site.owner}
        </span>
        <CookieSettingsButton />
      </div>
    </footer>
  );
}
