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
        <p className="text-[11px] uppercase tracking-[0.28em] text-brass">{kicker}</p>
        <h2 id={id} className="mt-3 font-serif text-4xl leading-none sm:text-5xl">
          {title}
        </h2>
      </div>
      {href ? (
        <Link
          href={href}
          className="inline-flex min-h-11 shrink-0 items-center border-b border-brass/50 text-[11px] uppercase tracking-[0.18em] text-brass transition hover:border-brass"
        >
          {linkLabel}
        </Link>
      ) : null}
    </div>
  );
}
