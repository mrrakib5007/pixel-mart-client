import React from "react";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import Logo from "@/components/Shared/Logo";

const QUICK_LINKS = [
  { label: "Home", href: "/" },
  { label: "Explore Products", href: "/products" },
  { label: "Become a Seller", href: "/become-seller" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

const RESOURCE_LINKS = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Login", href: "/login" },
  { label: "Register", href: "/register" },
] as const;

function XSocialIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M13.5 21v-7.5h2.5l.375-3H13.5V8.625c0-.867.24-1.458 1.484-1.458H16.5V4.48A20.3 20.3 0 0 0 14.184 4.35c-2.292 0-3.861 1.399-3.861 3.968V10.5H7.875v3h2.448V21h3.177Z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.21 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
    </svg>
  );
}

function YouTubeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M21.582 7.186a2.506 2.506 0 0 0-1.768-1.768C18.254 5 12 5 12 5s-6.254 0-7.814.418a2.506 2.506 0 0 0-1.768 1.768C2 8.746 2 12 2 12s0 3.254.418 4.814a2.506 2.506 0 0 0 1.768 1.768C5.746 19 12 19 12 19s6.254 0 7.814-.418a2.506 2.506 0 0 0 1.768-1.768C22 15.254 22 12 22 12s0-3.254-.418-4.814ZM10 15.002V8.998L15.196 12 10 15.002Z" />
    </svg>
  );
}

const SOCIAL_LINKS = [
  { label: "Follow PixelMart on X", href: "https://x.com", Icon: XSocialIcon },
  { label: "Follow PixelMart on Facebook", href: "https://facebook.com", Icon: FacebookIcon },
  { label: "Connect with PixelMart on LinkedIn", href: "https://linkedin.com", Icon: LinkedInIcon },
  { label: "Subscribe to PixelMart on YouTube", href: "https://youtube.com", Icon: YouTubeIcon },
] as const;

export default function Footer() {
  const currentYear = 2026;

  return (
    <footer className="mt-auto border-t border-brand-border bg-brand-surface text-brand-ink">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Short Description */}
          <div className="space-y-4 lg:col-span-4">
            <Logo size="md" />
            <p className="max-w-sm text-sm leading-relaxed text-brand-muted">
              A multi-vendor digital marketplace where creators sell website
              templates, UI kits, source code, graphics, and e-books with
              instant, secure downloads.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {SOCIAL_LINKS.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-brand-border bg-brand-bg text-brand-muted transition-colors duration-150 hover:border-brand-primary/40 hover:bg-brand-primary-soft hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Navigation Links */}
          <div className="lg:col-span-2">
            <h2 className="font-jakarta text-sm font-semibold uppercase tracking-wider text-brand-ink">
              Quick Links
            </h2>
            <ul className="mt-4 space-y-2.5">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-block py-0.5 text-sm text-brand-muted transition-colors duration-150 hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal & Account Links */}
          <div className="lg:col-span-3">
            <h2 className="font-jakarta text-sm font-semibold uppercase tracking-wider text-brand-ink">
              Legal &amp; Account
            </h2>
            <ul className="mt-4 space-y-2.5">
              {RESOURCE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-block py-0.5 text-sm text-brand-muted transition-colors duration-150 hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Information */}
          <div className="lg:col-span-3">
            <h2 className="font-jakarta text-sm font-semibold uppercase tracking-wider text-brand-ink">
              Contact Us
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-brand-muted">
              <li>
                <a
                  href="mailto:support@pixelmart.com"
                  className="inline-flex items-center gap-2.5 transition-colors duration-150 hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-primary-soft text-brand-primary">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>support@pixelmart.com</span>
                </a>
              </li>
              <li>
                <a
                  href="tel:+8801991465007"
                  className="inline-flex items-center gap-2.5 transition-colors duration-150 hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-primary-soft text-brand-primary">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>+8801991465007</span>
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-primary-soft text-brand-primary">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>Dhaka, Bangladesh</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Policy Bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-brand-border pt-6 text-xs text-brand-muted sm:flex-row">
          <p>&copy; {currentYear} PixelMart. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link
              href="/privacy-policy"
              className="transition-colors duration-150 hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="transition-colors duration-150 hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
            >
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
