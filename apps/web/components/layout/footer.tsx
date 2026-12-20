import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { NAV_LINKS } from "@/lib/nav-links";

// The icon library has no X logo, so these two icons are drawn here.
// The addresses are placeholders until Wellnest has its own accounts.
const SOCIAL_LINKS = [
  {
    label: "Wellnest on X",
    href: "https://x.com",
    path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
  },
  {
    label: "Wellnest on LinkedIn",
    href: "https://www.linkedin.com",
    path: "M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5M3 9.75h4V21H3zM9.5 9.75h3.8v1.6h.05c.53-.95 1.83-1.95 3.77-1.95 4.03 0 4.78 2.5 4.78 5.76V21h-4v-5.17c0-1.23-.02-2.82-1.8-2.82s-2.08 1.34-2.08 2.73V21h-4z",
  },
];

export function Footer() {
  return (
    <footer className="bg-forest text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-3 md:px-8">
        <div>
          <Logo className="text-white" />
          <p className="mt-4 text-sm text-white/80">Your health, thoughtfully cared for.</p>
        </div>

        <nav aria-label="Footer">
          <h2 className="font-serif text-lg">Quick links</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {[...NAV_LINKS, { href: "/about", label: "About Us" }, { href: "/contact", label: "Contact" }].map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-white/80 hover:text-white hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-serif text-lg">Health disclaimer</h2>
          <p className="mt-3 text-sm text-white/80">
            Wellnest helps you find and book healthcare professionals. Information on this website is not medical
            advice. In an emergency, contact your local emergency services immediately.
          </p>
          <div className="mt-5 flex gap-3">
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                className="flex size-10 items-center justify-center rounded-full border border-white/30 transition-colors hover:bg-white/10"
              >
                <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden>
                  <path d={social.path} />
                </svg>
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-white/15 px-5 py-5 text-center text-sm text-white/70">
        © {new Date().getFullYear()} Wellnest. All rights reserved.
      </div>
    </footer>
  );
}
