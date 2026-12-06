"use client";

import Image from "next/image";
import Link from "next/link";

import { useState } from "react";

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return <header className="site-header"><Link className="brand" href="/" aria-label="NSBE Harrisburg home"><Image className="brand-mark" src="/images/nsbe-pennstatehbg-logo-256.png" alt="" width={256} height={256} priority /><span><b>Penn State Harrisburg</b><strong>Student Chapter</strong></span></Link><div className="header-actions"><a className="login-link" href="/login">Member Login</a><button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="main-navigation">{menuOpen ? "Close" : "Menu"}</button></div><nav id="main-navigation" className={`site-nav ${menuOpen ? "is-open" : ""}`} aria-label="Main navigation"><Link href="/about" onClick={closeMenu}>About Our Chapter</Link><Link href="/events" onClick={closeMenu}>Events</Link><Link href="/eboard" onClick={closeMenu}>Officer Board</Link><Link href="/resources" onClick={closeMenu}>Learn More</Link><Link href="/login" onClick={closeMenu}>Member Login</Link></nav></header>;
}
