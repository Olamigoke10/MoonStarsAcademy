import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Header, siteNav } from "@/components/chrome";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <Header items={siteNav} />
      <main id="main" tabIndex={-1} className="page-head">
        <div className="wrap stack">
          <h1>This page is not on the map</h1>
          <p className="lead">The address may be mistyped, or the page may have moved.</p>
          <Link className="button" href="/">Go to the home page</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
