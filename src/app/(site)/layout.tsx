import { Footer, Header, siteNav } from "@/components/chrome";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (<><Header items={siteNav} /><main id="main" tabIndex={-1}>{children}</main><Footer /></>);
}
