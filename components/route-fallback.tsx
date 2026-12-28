"use client";

export function RouteLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-16">
      <p className="text-xs uppercase tracking-[0.22em] text-brass-deep">Loading</p>
      <div className="mt-4 h-10 w-2/3 max-w-md rounded-2xl bg-cream-deep" />
      <p className="mt-4 text-sm text-muted">Preparing this page.</p>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="space-y-3">
            <div className="aspect-[4/5] rounded-3xl bg-cream-deep" />
            <div className="h-3 w-1/2 rounded-full bg-cream-deep" />
            <div className="h-3 w-1/3 rounded-full bg-line" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function RouteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-start justify-center px-5 py-20">
      <p className="text-xs uppercase tracking-[0.28em] text-brass-deep">Aurane</p>
      <h1 className="mt-3 font-serif text-4xl">This page could not be opened.</h1>
      <p className="mt-4 text-sm leading-6 text-ink-soft">
        Please try again in a moment. If it continues, contact us and we will help.
      </p>
      <button
        type="button"
        onClick={reset}
        className="btn-primary mt-8 h-12 px-6 text-sm"
      >
        Try again
      </button>
    </div>
  );
}
