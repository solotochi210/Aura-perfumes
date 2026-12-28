import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-start justify-center blush-wash px-6 text-ink">
      <p className="text-xs uppercase tracking-[0.28em] text-brass-deep">Aurane</p>
      <h1 className="mt-3 font-serif text-5xl">This page could not be found.</h1>
      <p className="mt-4 max-w-md text-sm leading-7 text-ink-soft">
        The link may be outdated. Browse the shop or return home.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/shop" className="btn-primary inline-flex h-12 items-center px-6 text-sm">
          Shop
        </Link>
        <Link href="/" className="inline-flex h-12 items-center border border-plum px-6 text-sm rounded-full text-plum transition hover:bg-cream-deep">
          Home
        </Link>
      </div>
    </div>
  );
}
