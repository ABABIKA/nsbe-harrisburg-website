import Link from "next/link";
import { CopyrightYear } from "@/components/CopyrightYear";
import { SocialIcon, type SocialPlatform } from "@/components/SocialIcon";
import { DISCOVER_EAST_URL } from "@/lib/portal/content";

const socials: { name: SocialPlatform; href: string }[] = [
  { name: "Instagram", href: "https://www.instagram.com/nsbepsh/" },
  { name: "LinkedIn", href: "https://www.linkedin.com/company/nsbe-pennstatehbg/posts/" },
  { name: "TikTok", href: "https://www.tiktok.com/@nsbepsh" },
];

export function PublicFooter() {
  return (
    <footer className="public-footer">
      <div className="public-footer__main">
        <div className="public-footer__identity">
          <p className="public-footer__brand">NSBE at Penn State Harrisburg</p>
          <p>Excellence. Ownership. Presence.</p>
        </div>
        <nav className="public-footer__group" aria-label="Explore">
          <h2>Explore</h2>
          <Link href="/about">About Our Chapter</Link>
          <Link href="/events">Events</Link>
          <Link href="/eboard">Officer Board</Link>
          <Link href="/resources">Get Involved</Link>
        </nav>
        <nav className="public-footer__group public-footer__connect" aria-label="Connect">
          <h2>Connect</h2>
          <a href={DISCOVER_EAST_URL} target="_blank" rel="noreferrer">
            Discover East <span className="sr-only">(opens in a new tab)</span>
          </a>
          {socials.map(({ name, href }) => (
            <a key={name} href={href} target="_blank" rel="noreferrer">
              <SocialIcon platform={name} /> {name} <span className="sr-only">(opens in a new tab)</span>
            </a>
          ))}
        </nav>
      </div>
      <div className="public-footer__bottom">
        <span>© <CopyrightYear /> NSBE at Penn State Harrisburg</span>
      </div>
    </footer>
  );
}
