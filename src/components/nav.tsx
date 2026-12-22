"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export type NavItem = { href: string; label: string; button?: boolean; exact?: boolean };

export function NavLinks({ items }: { items: NavItem[] }) {
  const path = usePathname();
  return items.map(({ href, label, button, exact }) => {
    const here = !button && (path === href || (!exact && path.startsWith(`${href}/`)));
    return <Link key={href} href={href} className={button ? "button small" : undefined} aria-current={here ? "page" : undefined}>{label}</Link>;
  });
}

/** A native <details>, so it opens before (or without) JavaScript. */
export function PhoneMenu({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !ref.current?.open) return;
      ref.current.open = false;
      ref.current.querySelector("summary")?.focus();
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, []);
  return (
    <details className="menu" ref={ref}>
      <summary>Menu</summary>
      <nav className="links" aria-label="Main menu" onClick={(event) => {
        if ((event.target as HTMLElement).closest("a")) ref.current!.open = false;
      }}>{children}</nav>
    </details>
  );
}
