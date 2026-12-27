import Link from "next/link";

export function LegalPlaceholder({
  title,
  description,
  sections,
}: {
  title: string;
  description: string;
  sections: { heading: string; placeholder: string }[];
}) {
  return (
    <article className="mx-auto max-w-3xl px-5 py-16">
      <p className="text-xs uppercase tracking-[0.28em] text-brass-deep">Aurane policies</p>
      <h1 className="mt-3 font-serif text-5xl">{title}</h1>
      <p className="mt-4 text-sm leading-7 text-ink-soft">{description}</p>
      <p role="note" className="mt-8 border border-brass/40 bg-paper p-5 text-sm leading-6">
        <strong>PLACEHOLDER POLICY — NOT FINAL.</strong> Replace and review this draft with the business’s actual
        practices before relying on it or advertising it as a final policy.
      </p>
      <div className="mt-10 space-y-8">
        {sections.map((section) => (
          <section key={section.heading}>
            <h2 className="font-serif text-2xl">{section.heading}</h2>
            <p className="mt-2 text-sm leading-7 text-ink-soft">{section.placeholder}</p>
          </section>
        ))}
      </div>
      <p className="mt-10 border-t border-line pt-6 text-sm text-muted">
        Questions? Visit our <Link href="/contact" className="underline underline-offset-4">contact page</Link>.
      </p>
    </article>
  );
}
