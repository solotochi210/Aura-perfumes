"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#fff9f2", color: "#4a1942", fontFamily: "Georgia, serif" }}>
        <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column", justifyContent: "center", padding: 32 }}>
          <p style={{ letterSpacing: "0.28em", textTransform: "uppercase", fontSize: 12, color: "#b83a62" }}>Aurane</p>
          <h1 style={{ fontWeight: 500, fontSize: 48 }}>This page could not be opened.</h1>
          <p style={{ maxWidth: 420, lineHeight: 1.6, color: "#4f3b49" }}>Please try again in a moment.</p>
          <button
            type="button"
            onClick={reset}
            style={{ marginTop: 24, height: 48, background: "#b83a62", color: "#ffffff", border: 0, borderRadius: 999, padding: "0 24px" }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
