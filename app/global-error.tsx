"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#0c0b09", color: "#f4efe6", fontFamily: "Georgia, serif" }}>
        <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column", justifyContent: "center", padding: 32 }}>
          <p style={{ letterSpacing: "0.28em", textTransform: "uppercase", fontSize: 12, color: "#d4bc8a" }}>Aurane</p>
          <h1 style={{ fontWeight: 500, fontSize: 48 }}>This page could not be opened.</h1>
          <p style={{ maxWidth: 420, lineHeight: 1.6, color: "#d8d0c4" }}>Please try again in a moment.</p>
          <button
            type="button"
            onClick={reset}
            style={{ marginTop: 24, height: 48, background: "#f4efe6", color: "#0c0b09", border: 0, padding: "0 24px" }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
