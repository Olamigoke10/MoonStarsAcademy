import type { Metadata } from "next";
import { Header, officeNav } from "@/components/chrome";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <>
      <Header signOut items={officeNav} />
      <main id="main" tabIndex={-1} className="app-main"><div className="wrap">{children}</div></main>
    </>
  );
}
