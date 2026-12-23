import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, Phone, Instagram, MessageCircle, User, ShieldCheck, LogOut } from "lucide-react";
import { useAuth, useUser } from "@clerk/react";
import { FALLBACK_CONTACT, useSite } from "@/lib/site";

export const LOGO_URL =
  "https://customer-assets-lqy194kg.emergentagent.net/job_login-web-v2--8h8adhcs/artifacts/214bd4bb276f61a3_1000464932.png";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { data: site } = useSite();
  const { isSignedIn, signOut } = useAuth();
  const { user } = useUser();
  const contact = site?.contact ?? FALLBACK_CONTACT;

  const navLinks = [
    { label: "Home", href: "/#top" },
    { label: "About", href: "/#about" },
    { label: "Decorations", href: "/#services" },
    { label: "Gallery", href: "/#gallery" },
    { label: "Reviews", href: "/#reviews" },
    { label: "FAQ", href: "/#faq" },
    { label: "Contact", href: "/#contact" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-amber-200/60 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3">
          <img src={LOGO_URL} alt="Radhe Decoration" className="h-10 w-10 rounded-full object-cover ring-2 ring-amber-400/50" />
          <div className="leading-tight">
            <div className="font-serif text-lg font-bold tracking-tight text-stone-900">Radhe Decoration</div>
            <div className="text-[11px] font-medium uppercase tracking-wider text-amber-700">
              {site?.footer?.tagline || "Elegance in Every Celebration"}
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {navLinks.map((l) => (
            <a key={l.href} href={l.href} className="text-sm font-medium text-stone-700 transition hover:text-amber-700">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <a
            href={`https://wa.me/${contact.whatsapp}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
          >
            <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
          </a>

          {isSignedIn ? (
            <div className="flex items-center gap-2">
              <Link
                to="/account"
                className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-800 hover:bg-stone-50"
              >
                <User className="h-3.5 w-3.5" /> {user?.firstName || "Account"}
              </Link>
              <Link
                to="/admin"
                className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800 hover:bg-amber-100"
              >
                <ShieldCheck className="h-3.5 w-3.5" /> Admin
              </Link>
              <button
                onClick={() => signOut()}
                className="rounded-full p-2 text-stone-500 hover:bg-stone-100 hover:text-stone-800"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="rounded-full border border-stone-300 px-4 py-2 text-xs font-semibold text-stone-800 transition hover:bg-stone-100"
            >
              Login
            </Link>
          )}
        </div>

        <button
          onClick={() => setOpen((v) => !v)}
          className="rounded-lg p-2 text-stone-700 hover:bg-stone-100 md:hidden"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-stone-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="text-sm font-medium text-stone-700">
                {l.label}
              </a>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-stone-100 pt-3">
              {isSignedIn ? (
                <>
                  <Link to="/account" onClick={() => setOpen(false)} className="text-sm font-medium text-stone-800">
                    My account & enquiries
                  </Link>
                  <Link to="/admin" onClick={() => setOpen(false)} className="text-sm font-medium text-amber-700">
                    Admin panel
                  </Link>
                  <button onClick={() => signOut()} className="text-left text-sm font-medium text-red-600">
                    Sign out
                  </button>
                </>
              ) : (
                <Link to="/login" onClick={() => setOpen(false)} className="text-sm font-medium text-amber-700">
                  Login (optional)
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  const { data: site } = useSite();
  const contact = site?.contact ?? FALLBACK_CONTACT;

  return (
    <footer className="bg-stone-950 text-stone-300" data-testid="footer-contact">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <div className="flex items-center gap-3">
            <img src={LOGO_URL} alt="Radhe Decoration" className="h-11 w-11 rounded-full object-cover ring-2 ring-amber-500/40" />
            <div>
              <div className="font-serif text-xl font-bold text-white">Radhe Decoration</div>
              <div className="text-xs text-amber-400">{site?.footer?.tagline || "Elegance in Every Celebration"}</div>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-stone-400">
            {site?.footer?.text || "All categories of decoration & complete event planning — crafted with care for every celebration."}
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-amber-400">Quick Links</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li><a href="/#about" className="hover:text-white">About Us</a></li>
            <li><a href="/#services" className="hover:text-white">Decoration Folders</a></li>
            <li><a href="/#gallery" className="hover:text-white">Gallery</a></li>
            <li><a href="/#faq" className="hover:text-white">FAQ</a></li>
            <li><Link to="/admin" className="hover:text-white">Admin Panel</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-amber-400">Contact</h3>
          <div className="mt-4 space-y-2.5 text-sm">
            <p><span className="text-stone-500">Owner:</span> {contact.owner}</p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-amber-400" />
              <a href={`tel:${contact.phone}`} className="hover:text-white">{contact.phone_display}</a>
            </p>
            <p className="flex items-center gap-2">
              <Instagram className="h-4 w-4 text-pink-400" />
              <a href={contact.instagram_url} target="_blank" rel="noreferrer" className="hover:text-white">
                {contact.instagram_handle}
              </a>
            </p>
            <p className="text-stone-400">{contact.location}</p>
          </div>
        </div>
      </div>
      <div className="border-t border-stone-800 py-5 text-center text-xs text-stone-500">
        © {new Date().getFullYear()} Radhe Decoration — {contact.owner}. All rights reserved.
      </div>
    </footer>
  );
}

export function FloatingSocials() {
  const { data: site } = useSite();
  const contact = site?.contact ?? FALLBACK_CONTACT;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3">
      <a
        href={contact.instagram_url}
        target="_blank"
        rel="noreferrer"
        data-testid="floating-instagram-button"
        aria-label="Instagram"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 text-white shadow-lg transition hover:scale-105"
      >
        <Instagram className="h-5 w-5" />
      </a>
      <a
        href={`https://wa.me/${contact.whatsapp}`}
        target="_blank"
        rel="noreferrer"
        data-testid="floating-whatsapp-button"
        aria-label="WhatsApp"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg transition hover:scale-105"
      >
        <MessageCircle className="h-5 w-5" />
      </a>
    </div>
  );
}
