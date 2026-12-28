"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import { GENDER_LABELS, type Gender } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { cartCount, useCart, useCartHydrated } from "@/store/cart";

const SearchBox = dynamic(() => import("@/components/storefront/search-box").then((mod) => mod.SearchBox));

const container = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";
const logoSrc =
  "https://dodptt9f4zk9h.cloudfront.net/stores/294798/da31fd5d-07dc-4849-91be-91e1c034f75a.jpeg";

export function SiteHeader({
  businessName,
  genders,
  hasBestsellers,
}: {
  businessName: string;
  genders: Gender[];
  hasBestsellers: boolean;
}) {
  const items = useCart((state) => state.items);
  const wishlist = useCart((state) => state.wishlist);
  const open = useCart((state) => state.open);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const hydrated = useCartHydrated();
  const pathname = usePathname();
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
    setSearchOpen(false);
  }

  const navLinks = [
    { href: "/shop", label: "Shop" },
    ...genders.map((gender) => ({ href: `/collections/${gender.toLowerCase()}`, label: GENDER_LABELS[gender] })),
    { href: "/brands", label: "Brands" },
    { href: "/new-arrivals", label: "New Arrivals" },
    ...(hasBestsellers ? [{ href: "/bestsellers", label: "Bestsellers" }] : []),
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ];

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const count = hydrated ? cartCount(items) : 0;
  const saved = hydrated ? (wishlist?.length ?? 0) : 0;

  function closeMenu() {
    setMenuOpen(false);
    setSearchOpen(false);
  }

  return (
    <header className="relative border-b border-line bg-cream/95 text-plum shadow-[0_6px_20px_-16px_rgb(74_25_66/0.4)] backdrop-blur-md">
      <div className={`${container} grid h-16 grid-cols-[auto_auto_1fr_auto] items-center gap-1 sm:grid-cols-[1fr_auto_1fr] sm:gap-2 md:h-20`}>
        <div className="col-start-1 row-start-1 flex items-center">
          <button
            type="button"
            className="-ml-2 inline-flex h-11 w-11 items-center justify-center lg:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => {
              setSearchOpen(false);
              setMenuOpen((value) => !value);
            }}
          >
            {menuOpen ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
          </button>
          <Link
            href="/track-order"
            className="hidden h-11 items-center text-[11px] uppercase tracking-[0.2em] text-muted transition hover:text-brass lg:inline-flex"
          >
            Track order
          </Link>
        </div>
        <Link
          href="/"
          aria-label={businessName}
          onClick={closeMenu}
          className="col-start-3 row-start-1 inline-flex min-w-0 items-center gap-2 justify-self-center font-serif text-2xl font-semibold tracking-wide text-plum sm:col-start-2 md:text-3xl"
        >
          <Image
            src={logoSrc}
            alt=""
            width={200}
            height={200}
            sizes="(min-width: 768px) 48px, 36px"
            quality={75}
            className="h-9 w-auto shrink-0 rounded-full md:h-12"
          />
          <span className="truncate">{businessName}</span>
        </Link>
        <button
          type="button"
          className="col-start-2 row-start-1 inline-flex h-11 w-10 items-center justify-center transition hover:text-brass sm:hidden"
          aria-label={searchOpen ? "Close search" : "Search perfumes"}
          aria-expanded={searchOpen}
          onClick={() => {
            setMenuOpen(false);
            setSearchOpen((value) => !value);
          }}
        >
          {searchOpen ? <X className="h-5 w-5" aria-hidden /> : <Search className="h-5 w-5" aria-hidden />}
        </button>
        <div className="col-start-4 row-start-1 -mr-2 flex items-center justify-end sm:col-start-3 sm:gap-1">
          <button
            type="button"
            className="hidden h-11 w-11 items-center justify-center transition hover:text-brass sm:inline-flex"
            aria-label={searchOpen ? "Close search" : "Search perfumes"}
            aria-expanded={searchOpen}
            onClick={() => {
              setMenuOpen(false);
              setSearchOpen((value) => !value);
            }}
          >
            {searchOpen ? <X className="h-5 w-5" aria-hidden /> : <Search className="h-5 w-5" aria-hidden />}
          </button>
          <Link
            href="/wishlist"
            onClick={closeMenu}
            aria-label={`Wishlist, ${saved} saved`}
            className="relative inline-flex h-11 w-10 items-center justify-center transition hover:text-brass sm:w-11"
          >
            <Heart className="h-5 w-5" aria-hidden />
            {saved > 0 ? (
              <span className="absolute top-1 right-0 min-w-4 rounded-full bg-primary px-1 text-center text-[10px] leading-4 text-white">
                {saved}
              </span>
            ) : null}
          </Link>
          <button
            type="button"
            onClick={open}
            className="relative inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap px-2 text-xs uppercase tracking-[0.16em] transition hover:text-brass"
          >
            <ShoppingBag className="h-5 w-5 shrink-0" aria-hidden />
            <span className="sr-only leading-none sm:not-sr-only">Cart</span>{" "}
            <span key={count} className={cn("min-w-5 rounded-full bg-primary px-1.5 text-center text-[11px] leading-5 text-white", count > 0 && "cart-bump")}>{count}</span>
            <span className="sr-only">{count === 1 ? " item" : " items"}</span>
          </button>
        </div>
      </div>
      <nav aria-label="Main" className="hidden border-t border-line/60 lg:block">
        <ul className={`${container} flex flex-wrap items-center justify-center gap-x-7`}>
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                className={cn(
                  "inline-flex h-11 items-center border-b-2 text-[11px] font-medium uppercase tracking-[0.18em] transition hover:text-brass",
                  pathname === link.href ? "border-gold text-plum" : "border-transparent text-ink-soft",
                )}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {searchOpen ? (
        <div className={`${container} pb-3 lg:pt-3`}>
          <SearchBox onDone={() => setSearchOpen(false)} />
        </div>
      ) : null}
      {menuOpen ? (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="absolute inset-x-0 top-full z-40 flex h-[calc(100dvh-6.5rem)] flex-col overflow-y-auto border-t border-line bg-cream px-5 py-6 lg:hidden"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={closeMenu}
              aria-current={pathname === link.href ? "page" : undefined}
              className={cn(
                "flex min-h-13 shrink-0 items-center border-b border-line font-serif text-2xl text-plum",
                pathname === link.href && "text-brass",
              )}
            >
              {link.label}
            </Link>
          ))}
          <div className="mt-6 grid gap-1 text-xs uppercase tracking-[0.18em] text-ink-soft">
            <Link href="/wishlist" onClick={closeMenu} className="flex min-h-11 items-center">
              Wishlist
            </Link>
            <Link href="/track-order" onClick={closeMenu} className="flex min-h-11 items-center">
              Track order
            </Link>
            <Link href="/locations" onClick={closeMenu} className="flex min-h-11 items-center">
              Locations
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
