import Link from "next/link";

export const shell = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";

export function SectionHeading({
  kicker,
  title,
  href,
  linkLabel = "View all",
  id,
}: {
  kicker: string;
  title: string;
  href?: string;
  linkLabel?: string;
  id?: string;
}) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4 sm:mb-10">
      <div>
        <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.24em] text-brass-deep">
          <span className="h-1.5 w-1.5 rotate-45 bg-gold" aria-hidden />
          {kicker}
        </p>
        <h2 id={id} className="mt-3 font-serif text-4xl leading-none sm:text-5xl">
          {title}
        </h2>
      </div>
      {href ? (
        <Link
          href={href}
          className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-blush px-4 text-[11px] font-medium uppercase tracking-[0.14em] text-plum transition hover:bg-plum hover:text-ivory"
        >
          {linkLabel}
        </Link>
      ) : null}
    </div>
  );
}
