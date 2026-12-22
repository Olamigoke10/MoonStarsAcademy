import type { Metadata, Viewport } from "next";
import "@fontsource-variable/gabarito";
import "@fontsource/atkinson-hyperlegible/400.css";
import "@fontsource/atkinson-hyperlegible/700.css";
import "./globals.css";
import { school } from "@/content/school";
import { siteUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${school.fullName}, Lagos`, template: `%s · ${school.name}` },
  description: `A school in Lagos where each child’s own brilliance shines. Founded in ${school.founded}. Read about us and apply for a place online.`,
};
export const viewport: Viewport = { themeColor: "#ffbf2b" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG">
      <body>{children}</body>
    </html>
  );
}
