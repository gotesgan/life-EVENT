'use client';

/**
 * Global error boundary.
 *
 * This replaces the root layout when it throws, so the app provider tree is
 * unavailable. Keep the error UI in plain HTML with inline styles.
 */
export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Something went wrong — Life Events</title>
      </head>
      <body
        style={{
          margin: 0,
          fontFamily: 'system-ui, -apple-system, sans-serif',
          background: '#fafafa',
          color: '#111',
        }}
      >
        <main
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '100vh',
            padding: '2rem',
            textAlign: 'center',
          }}
        >
          <h1
            style={{
              fontSize: '1.75rem',
              fontWeight: 600,
              marginBottom: '1rem',
            }}
          >
            Something went wrong on our side
          </h1>
          <p style={{ fontSize: '1rem', lineHeight: 1.5, maxWidth: 420, margin: 0 }}>
            This page could not be built. It is a fault in our application, not something you did.
            Trying again often works; if it does not, the homepage always will.
          </p>
          {error.digest ? (
            <p
              style={{
                marginTop: '1rem',
                fontSize: '0.875rem',
                color: '#666',
                fontFamily: 'ui-monospace, monospace',
              }}
            >
              Reference: {error.digest}
            </p>
          ) : null}
          <button
            onClick={retry}
            style={{
              marginTop: '1.5rem',
              padding: '0.75rem 1.5rem',
              fontSize: '1rem',
              background: '#111',
              color: '#fff',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
            }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
