import Link from "next/link";
import { logoutAction } from "@/actions/account";
import { school } from "@/content/school";
import { NavLinks, PhoneMenu, type NavItem } from "./nav";
import { STAR } from "./star";

export function Logo() {
  return (
    <Link href="/" className="logo">
      <svg viewBox="0 0 48 48" aria-hidden="true" fill="currentColor">
        <path d="M25 3a21 21 0 1 0 19 31A18 18 0 0 1 25 3Z" />
        <path d={STAR} transform="translate(26 7) scale(.44)" />
      </svg>
      {school.name}
    </Link>
  );
}

export function Header({ items, signOut = false }: { items: NavItem[]; signOut?: boolean }) {
  const exit = signOut && (
    <form action={logoutAction}><button className="button plain small">Sign out</button></form>
  );
  return (
    <header className="site-header">
      <a className="skip" href="#main">Skip to content</a>
      <div className="wrap">
        <Logo />
        <nav className="links wide" aria-label="Main"><NavLinks items={items} />{exit}</nav>
        <PhoneMenu><NavLinks items={items} />{exit}</PhoneMenu>
      </div>
    </header>
  );
}

export const siteNav: NavItem[] = [
  { href: "/about", label: "About" },
  { href: "/admissions", label: "Admissions" },
  { href: "/news", label: "News" },
  { href: "/play", label: "Play" },
  { href: "/contact", label: "Contact" },
  { href: "/portal", label: "Family sign in" },
  { href: "/admissions#apply", label: "Apply", button: true },
];

export const officeNav: NavItem[] = [
  { href: "/admin", label: "Applications", exact: true },
  { href: "/admin/enquiries", label: "Enquiries" },
  { href: "/admin/news", label: "News" },
  { href: "/portal/profile", label: "Password" },
];

export const familyNav: NavItem[] = [
  { href: "/portal", label: "Applications", exact: true },
  { href: "/portal/apply", label: "New application" },
  { href: "/portal/profile", label: "Your details" },
];

export function Footer() {
  return (
    <footer className="site-footer on-dark">
      <div className="wrap">
        <div className="stack">
          <Logo />
          <p>{school.fullName}<br />{school.street}<br />{school.city}</p>
        </div>
        <nav aria-label="Footer">
          <ul>{siteNav.filter((item) => !item.button).map((item) => <li key={item.href}><Link href={item.href}>{item.label}</Link></li>)}</ul>
        </nav>
        <ul>
          <li><a href={school.phoneHref}>{school.phone}</a></li>
          <li><a href={`mailto:${school.email}`} style={{ overflowWrap: "anywhere" }}>{school.email}</a></li>
        </ul>
        <small>© {new Date().getFullYear()} {school.fullName}. Founded {school.founded}.</small>
      </div>
    </footer>
  );
}
