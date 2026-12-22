"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="page-head" style={{ minHeight: "100svh" }}>
      <div className="wrap stack">
        <h1>Something went wrong on our side</h1>
        <p className="lead">Try again. If it keeps happening, please call the school office.</p>
        <button className="button" onClick={reset}>Try again</button>
      </div>
    </main>
  );
}
