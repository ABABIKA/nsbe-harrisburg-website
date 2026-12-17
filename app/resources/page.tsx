import Image from "next/image";
import Link from "next/link";
import { PublicPage } from "@/components/PublicPage";
import { SocialIcon, type SocialPlatform } from "@/components/SocialIcon";
import { DISCOVER_EAST_URL } from "@/lib/portal/content";

export const metadata = {
  title: "Get Involved | NSBE at Penn State Harrisburg",
  description: "Build connections and find your place with NSBE at Penn State Harrisburg.",
};

const socialLinks: {
  platform: SocialPlatform;
  handle: string;
  description: string;
  href: string;
}[] = [
  {
    platform: "Instagram",
    handle: "@nsbepsh",
    description: "Chapter life, updates, and announcements.",
    href: "https://www.instagram.com/nsbepsh/",
  },
  {
    platform: "LinkedIn",
    handle: "NSBE Penn State Harrisburg",
    description: "Professional news and opportunities.",
    href: "https://www.linkedin.com/company/nsbe-pennstatehbg/posts/",
  },
  {
    platform: "TikTok",
    handle: "@nsbepsh",
    description: "A look behind the scenes.",
    href: "https://www.tiktok.com/@nsbepsh",
  },
];

export default function ResourcesPage() {
  return (
    <PublicPage>
      <article className="public-page get-involved-page">
        <header className="public-page__hero get-involved-page__hero">
          <p className="section-kicker">Get involved</p>
          <h1>Find your<br /><em>place.</em></h1>
          <p className="public-page__intro">
            Build connections, discover opportunities, and become part of NSBE at Penn State Harrisburg.
          </p>
        </header>

        <section className="public-section public-section--cream get-involved-membership" aria-labelledby="membership-title">
          <figure className="get-involved-membership__photo">
            <Image
              src="/images/gallery/02-executive-board-steps.jpg"
              alt="NSBE chapter members standing together on campus steps"
              fill
              fetchPriority="high"
              sizes="(max-width: 53.125rem) 100vw, 45vw"
            />
          </figure>
          <div className="get-involved-membership__copy">
            <p className="public-eyebrow">Become a member</p>
            <h2 id="membership-title">Your next chapter starts here.</h2>
            <p>Join our organization through Discover East and connect with our community.</p>
            <div className="get-involved-membership__actions">
              <a className="button button-red" href={DISCOVER_EAST_URL} target="_blank" rel="noreferrer">
                Join through Discover East <span aria-hidden="true">↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <Link className="get-involved-events-link" href="/events">Explore chapter events <span aria-hidden="true">→</span></Link>
            </div>
          </div>
        </section>

        <section className="public-section get-involved-social" aria-labelledby="social-title">
          <p className="public-eyebrow">Follow our journey</p>
          <h2 id="social-title">Beyond the classroom.</h2>
          <ul className="get-involved-social__list">
            {socialLinks.map(({ platform, handle, description, href }) => (
              <li key={platform}>
                <a className="get-involved-social__card" href={href} target="_blank" rel="noreferrer">
                  <span className="get-involved-social__icon"><SocialIcon platform={platform} /></span>
                  <span className="get-involved-social__copy">
                    <span className="get-involved-social__name">{platform}</span>
                    <span className="get-involved-social__handle">{handle}</span>
                    <span className="get-involved-social__description">{description}</span>
                  </span>
                  <span className="get-involved-social__arrow" aria-hidden="true">↗</span>
                  <span className="sr-only">Opens in a new tab</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </PublicPage>
  );
}
