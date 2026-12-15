import Link from "next/link";
import { Clock, Mail, MapPin } from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { SITE } from "@/lib/constants";

const columns = [
  {
    title: "Shop",
    links: [
      { href: "/products", label: "All coffee" },
      { href: "/wizard", label: "Brew wizard" },
      { href: "/account/profiles", label: "Coffee profiles" },
      { href: "/account/orders", label: "Track an order" },
    ],
  },
  {
    title: "Explore",
    links: [
      { href: "/coffee-hub", label: "Coffee Hub" },
      { href: "/coffee-hub/compare", label: "Compare origins" },
      { href: "/flavor-wheel", label: "Flavor wheel" },
      { href: "/learn", label: "Learn" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "Our story" },
      { href: "/about#shipping-and-returns", label: "Shipping & returns" },
      { href: "/about#contact", label: "Contact" },
      { href: "/login", label: "Sign in" },
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className="bg-bean-950 text-cream-200 mt-24">
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.3fr_2fr] lg:px-8">
        <div className="max-w-sm">
          <Logo inverted />
          <p className="text-cream-300/80 mt-5 text-sm leading-relaxed text-pretty">
            A specialty roastery and coffee encyclopedia in one. We roast in small batches and
            explain every cup in plain language.
          </p>
          <ul className="text-cream-300/80 mt-7 space-y-3 text-sm">
            <li className="flex items-start gap-3">
              <MapPin className="text-copper-400 mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {SITE.address}
            </li>
            <li className="flex items-start gap-3">
              <Clock className="text-copper-400 mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {SITE.hours}
            </li>
            <li className="flex items-start gap-3">
              <Mail className="text-copper-400 mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <a href={`mailto:${SITE.email}`} className="hover:text-cream-50">
                {SITE.email}
              </a>
            </li>
          </ul>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {columns.map((column) => (
            <div key={column.title}>
              <h3 className="text-cream-400 text-[0.7rem] font-semibold tracking-[0.22em] uppercase">
                {column.title}
              </h3>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link
                      href={link.href}
                      className="text-cream-200/75 hover:text-cream-50 text-sm transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-cream-50/10 border-t">
        <div className="text-cream-400 mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-3 px-4 py-6 text-xs sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p>
            © {new Date().getFullYear()} {SITE.name}. A course project, built for the love of
            coffee.
          </p>
          <p>Freshly roasted · Secure sandbox payments · Made in Portland</p>
        </div>
      </div>
    </footer>
  );
}
