import Link from "next/link";

export function PolicyArticle({
  eyebrow,
  title,
  intro,
  sections,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  sections: { heading: string; body: string }[];
}) {
  return (
    <article className="mx-auto max-w-3xl px-5 py-16">
      <p className="text-xs uppercase tracking-[0.28em] text-brass-deep">{eyebrow}</p>
      <h1 className="mt-3 font-serif text-5xl">{title}</h1>
      <p className="mt-4 text-sm leading-7 text-ink-soft">{intro}</p>
      <div className="panel mt-10 space-y-8 p-6 sm:p-10">
        {sections.map((section) => (
          <section key={section.heading}>
            <h2 className="font-serif text-2xl">{section.heading}</h2>
            <p className="mt-2 text-sm leading-7 text-ink-soft">{section.body}</p>
          </section>
        ))}
      </div>
      <p className="mt-10 border-t border-line pt-6 text-sm text-muted">
        Questions? Visit our{" "}
        <Link href="/contact" className="underline underline-offset-4">
          contact page
        </Link>
        .
      </p>
    </article>
  );
}
