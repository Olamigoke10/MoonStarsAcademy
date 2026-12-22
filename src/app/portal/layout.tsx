import type { Metadata } from "next";
import { familyNav, Header, officeNav } from "@/components/chrome";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { robots: { index: false } };

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <>
      <Header signOut items={user.role === "admin" ? officeNav : familyNav} />
      <main id="main" tabIndex={-1} className="app-main"><div className="wrap">{children}</div></main>
    </>
  );
}
