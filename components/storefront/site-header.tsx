"use client";

import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { cartCount, useCart } from "@/store/cart";

const container = "mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8";
const logoSrc =
  "https://dodptt9f4zk9h.cloudfront.net/stores/294798/da31fd5d-07dc-4849-91be-91e1c034f75a.jpeg";

const navLinks = [
  { href: "/shop", label: "Shop" },
  { href: "/brands", label: "Brands" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

const subscribeToCartHydration = (onStoreChange: () => void) =>
  useCart.persist.onFinishHydration(onStoreChange);
const getCartHydrationSnapshot = () => useCart.persist.hasHydrated();
const getCartServerSnapshot = () => false;

export function SiteHeader({
  businessName,
}: {
  businessName: string;
}) {
  const items = useCart((state) => state.items);
  const open = useCart((state) => state.open);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const hydrated = useSyncExternalStore(
    subscribeToCartHydration,
    getCartHydrationSnapshot,
    getCartServerSnapshot,
  );

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const count = hydrated ? cartCount(items) : 0;
  const router = useRouter();
  const [query, setQuery] = useState("");

  function closeMenu() {
    setMenuOpen(false);
  }

  function search(event: FormEvent) {
    event.preventDefault();
    const term = query.trim();
    setMenuOpen(false);
    setSearchOpen(false);
    router.push(term ? `/shop?q=${encodeURIComponent(term)}` : "/shop");
  }

  return (
    <header className="relative border-b border-line/80 bg-cream/95 backdrop-blur-md">
      <div className={`${container} flex h-16 items-center justify-between gap-3 md:h-20`}>
        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center md:hidden"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((value) => !value)}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
        <nav className="hidden items-center gap-7 text-xs uppercase tracking-[0.22em] text-ink-soft md:flex">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} className="inline-flex h-11 items-center transition hover:text-ink">
              {link.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/"
          aria-label={businessName}
          className="inline-flex items-center gap-2 font-serif text-2xl tracking-wide text-ink md:text-3xl"
        >
          <Image
            src={logoSrc}
            alt=""
            width={200}
            height={200}
            sizes="(min-width: 768px) 48px, 40px"
            quality={75}
            loading="eager"
            className="h-10 w-auto md:h-12"
          />
          <span>{businessName}</span>
        </Link>
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center"
            aria-label={searchOpen ? "Close search" : "Search perfumes"}
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((value) => !value)}
          >
            <Search className="h-5 w-5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={open}
            className="inline-flex h-11 shrink-0 items-center gap-1 whitespace-nowrap px-1 text-xs uppercase tracking-[0.16em]"
            aria-label="Open cart"
          >
            <ShoppingBag className="h-5 w-5 shrink-0 -translate-y-px" aria-hidden />
            <span className="leading-none">Cart</span>
            <span className="min-w-4 leading-none text-brass">{count}</span>
          </button>
        </div>
      </div>
      {searchOpen ? (
        <form onSubmit={search} className={`${container} flex flex-wrap items-center gap-2 pb-3`}>
          <label className="sr-only" htmlFor="shop-search">
            Search perfumes
          </label>
          <input
            id="shop-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search perfumes"
            autoFocus
            className="h-11 min-w-0 flex-1 border border-line bg-paper px-3 text-sm text-ink outline-none focus:border-brass"
          />
          <button
            type="submit"
            className="inline-flex h-11 items-center gap-2 bg-ink px-4 text-xs uppercase tracking-[0.16em] text-cream"
          >
            Search
          </button>
        </form>
      ) : null}
      {menuOpen ? (
        <nav className="absolute inset-x-0 top-full z-40 flex h-[calc(100dvh-7.5rem)] flex-col gap-1 overflow-y-auto border-t border-line bg-cream px-4 py-6 md:hidden">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={closeMenu}
              className="flex h-12 items-center text-sm uppercase tracking-[0.18em]"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
