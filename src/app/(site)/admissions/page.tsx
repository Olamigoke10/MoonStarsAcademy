import type { Metadata } from "next";
import Link from "next/link";
import { Constellation } from "@/components/constellation";
import { PageHead } from "@/components/page-head";
import { applicationSteps, faqs, openSessions, school } from "@/content/school";

export const metadata: Metadata = {
  title: "Admissions",
  description: `How to apply for a place at ${school.fullName}, step by step.`,
};
// The open school years depend on today's date.
export const revalidate = 86_400;

export default function Admissions() {
  const [thisYear, nextYear] = openSessions();
  return (
    <>
      <PageHead title="Apply for a place">
        Applications are open for {thisYear} and {nextYear}. It all happens online, and you can follow it from your phone.
      </PageHead>
      <section className="band" id="apply">
        <div className="wrap">
          <h2>How it works</h2>
          <Constellation points={applicationSteps.map((s) => ({ ...s }))} />
          <div className="row" style={{ marginTop: 48 }}>
            <Link className="button" href="/signup">Create a family account</Link>
            <Link className="button plain" href="/login">I already have one</Link>
          </div>
        </div>
      </section>
      <section className="band moon">
        <div className="wrap columns">
          <div className="faq">
            <h2 style={{ marginBottom: 20 }}>Questions families ask</h2>
            {faqs.map(({ q, a }) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
          </div>
          <div className="stack">
            <h2>Rather talk it through?</h2>
            <p>Ask the school office about classes, fees or a visit.</p>
            <div className="row">
              <a className="button" href={school.phoneHref}>Call {school.phone}</a>
              <Link className="button plain" href="/contact">Send a message</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
