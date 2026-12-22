import type { Metadata } from "next";
import { enquiryAction } from "@/actions/family";
import { ActionForm } from "@/components/action-form";
import { PageHead } from "@/components/page-head";
import { enquiryTopics, mapHref, school } from "@/content/school";

export const metadata: Metadata = {
  title: "Contact",
  description: `Call, write to or visit ${school.fullName} at ${school.street}, ${school.city}.`,
};

export default function Contact() {
  return (
    <>
      <PageHead title="Talk to us">Ask a question, or arrange to come and see the school.</PageHead>
      <section className="band">
        <div className="wrap columns">
          <div className="stack">
            <h2>Send a message</h2>
            <ActionForm action={enquiryAction} submit="Send message" busy="Sending…" once trap groups={[{ fields: [
              { name: "name", label: "Your name", autoComplete: "name" },
              { name: "email", label: "Email", type: "email", autoComplete: "email", half: true },
              { name: "phone", label: "Phone", type: "tel", autoComplete: "tel", optional: true, half: true },
              { name: "topic", label: "What is it about?", type: "select", options: enquiryTopics },
              { name: "message", label: "Message", type: "textarea", rows: 6 },
            ] }]} />
          </div>
          <div className="empty">
            <dl className="facts">
              <div><dt>Phone</dt><dd><a href={school.phoneHref}>{school.phone}</a></dd></div>
              <div><dt>Email</dt><dd><a href={`mailto:${school.email}`}>{school.email}</a></dd></div>
              <div><dt>Address</dt><dd>{school.street}<br />{school.city}</dd></div>
            </dl>
            <a className="button plain" style={{ marginTop: 28 }} href={mapHref} target="_blank" rel="noopener">Open in Google Maps</a>
          </div>
        </div>
      </section>
    </>
  );
}
