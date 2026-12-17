"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/about", label: "About Our Chapter" },
  { href: "/events", label: "Events" },
  { href: "/eboard", label: "Officer Board" },
  { href: "/resources", label: "Get Involved" },
];

// Every page link is always visible: no menu button to open first.
export function Navbar() {
  const pathname = usePathname();

  return <><header className="site-header">
    <Link className="brand" href="/" aria-label="NSBE at Penn State Harrisburg home"><Image className="brand-mark" src="/images/nsbe-pennstatehbg-logo-256.png" alt="" width={256} height={256} preload /><span><b>NSBE at</b><strong>Penn State Harrisburg</strong></span></Link>
    <nav className="site-nav" aria-label="Main navigation">
      {LINKS.map((l) => <Link key={l.href} href={l.href} aria-current={pathname === l.href ? "page" : undefined}>{l.label}</Link>)}
    </nav>
    <div className="header-actions"><a className="login-link" href="/login">Member Login</a></div>
  </header>
    <div className="flame" aria-hidden="true"><span /><span /><span /></div>
  </>;
}
