import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/Button";
import { ChapterPhotos } from "@/components/ChapterPhotos";
import { Hero } from "@/components/Hero";
import { Navbar } from "@/components/Navbar";
import { PublicFooter } from "@/components/PublicFooter";
import { DISCOVER_EAST_URL, classifyEvents, portalContent } from "@/lib/portal/content";
import { formatDate } from "@/lib/portal/format";

export const dynamic = "force-dynamic";

export default function Home() {
  const { upcoming } = classifyEvents(portalContent.events);
  const nextEvent = upcoming[0];
  return <div className="site-shell"><Navbar /><main><Hero />
    <section className="about section-pad" id="about">
      <div className="about__grid">
        <figure className="about__photo"><Image src="/images/gallery/03-executive-board-stairs.jpg" alt="The executive board lined up on a curved staircase at night, one member kneeling in front" fill sizes="(max-width: 53.125rem) 100vw, 40vw" /></figure>
        <div className="about__copy">
          <p className="section-kicker">Our mission</p>
          <p className="about__mission">To increase the number of culturally responsible Black engineers who excel academically, succeed professionally, and positively impact the community.</p>
          <div className="values" aria-label="Highlights of the national mission"><span>Academic Excellence</span><span>Professional Success</span><span>Community Impact</span></div>
          <Link className="button button-dark" href="/about">About our chapter <span aria-hidden="true">→</span></Link>
        </div>
      </div>
      <div className="experience-intro"><p className="section-kicker">Chapter experience</p><h2>More Than a Membership.</h2><p>Find your people, build your engineering future, and make an impact together.</p></div>
      <ChapterPhotos label="Chapter experiences" />
    </section>
    <section className="involved" id="events">
      <div className="next-up section-pad"><p className="section-kicker">Next up</p><h2>Make space<br />to connect.</h2>{nextEvent ? <div className="home-event"><p className="event-label">{nextEvent.isSample ? "Sample event · not confirmed" : nextEvent.category}</p><h3>{nextEvent.title}</h3><p>{formatDate(nextEvent.date)} · {nextEvent.time}</p><p>{nextEvent.location}</p><p>{nextEvent.summary}</p><a className="event-official-link" href={DISCOVER_EAST_URL} target="_blank" rel="noreferrer">Official details on Discover East ↗</a></div> : <p className="event-placeholder">No upcoming events are listed right now. Check Discover East for official chapter announcements and registration.</p>}<Link className="button button-dark" href="/events">View events <span aria-hidden="true">→</span></Link></div>
      <div className="involved__content section-pad" id="involved"><p className="section-kicker">Get involved</p><h2>Your path starts<br />right here.</h2><p>Connect with our chapter on Discover East, follow us on Instagram, and join us at our general body meetings and events.</p><div className="involved-links"><Button href={DISCOVER_EAST_URL} target="_blank" rel="noreferrer">Join NSBE <span aria-hidden="true">↗</span><span className="sr-only"> on Discover East (opens in a new tab)</span></Button><a href="https://www.instagram.com/nsbepsh/" target="_blank" rel="noreferrer">Follow @nsbepsh on Instagram ↗<span className="sr-only"> (opens in a new tab)</span></a><Link href="/resources">Get involved <span aria-hidden="true">→</span></Link></div></div>
    </section>
  </main><PublicFooter /></div>;
}
