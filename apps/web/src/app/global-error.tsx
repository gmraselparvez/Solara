"use client";

/**
 * Shown when the root layout itself fails (for example the database is down).
 * It replaces the whole document, so it can't use the CMS, the brand styles or
 * fonts: everything here is inline and self-contained.
 */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en-BD">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#034D2C", color: "#FBEFE1", fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" }}>
        <title>Something went wrong · SALORA</title>
        <main style={{ maxWidth: 520, padding: "48px 24px", textAlign: "center" }}>
          <p style={{ margin: 0, fontSize: 14, letterSpacing: "0.2em", fontWeight: 600 }}>SALORA</p>
          <h1 style={{ margin: "16px 0 0", fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 32, lineHeight: 1.2, fontWeight: 600 }}>
            Something went wrong on our side
          </h1>
          <p style={{ margin: "16px 0 0", fontSize: 16, lineHeight: 1.6 }}>
            Please try again in a minute. You can also message us on Instagram (@eat_salora).
          </p>
          <div style={{ marginTop: 28, display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => retry()}
              style={{ cursor: "pointer", border: 0, borderRadius: 999, padding: "12px 24px", background: "#FBEFE1", color: "#034D2C", fontSize: 16, fontWeight: 600 }}
            >
              Try again
            </button>
            <a
              href="https://www.instagram.com/eat_salora"
              target="_blank"
              rel="noopener noreferrer"
              style={{ borderRadius: 999, padding: "12px 24px", border: "1px solid #FBEFE1", color: "#FBEFE1", fontSize: 16, fontWeight: 600, textDecoration: "none" }}
            >
              Message us on Instagram
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
