import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/Button";
import { ChapterPhotos } from "@/components/ChapterPhotos";
import { Hero } from "@/components/Hero";
import { Navbar } from "@/components/Navbar";

export default function Home() {
  return <div className="site-shell"><Navbar /><main><Hero />
    <section className="about section-pad" id="about">
      <div className="about__grid">
        <figure className="about__photo"><Image src="/images/gallery/03-executive-board-stairs.jpg" alt="The executive board lined up on a curved staircase at night, one member kneeling in front" fill sizes="(max-width: 53.125rem) 100vw, 40vw" /></figure>
        <div className="about__copy">
          <p className="section-kicker">Our mission</p>
          <p className="about__mission">To increase the number of culturally responsible Black engineers who excel academically, succeed professionally, and positively impact the community.</p>
          <div className="values" aria-label="Chapter values"><span>Academic Excellence</span><span>Professional Success</span><span>Community Impact</span></div>
          <Link className="button button-dark" href="/about">About our chapter <span aria-hidden="true">&#8599;</span></Link>
        </div>
      </div>
      <ChapterPhotos />
    </section>
    <section className="involved" id="events">
      <div className="next-up section-pad"><p className="section-kicker">Next up</p><h2>Make space<br />to connect.</h2><p className="event-placeholder">Meetings, workshops, and service events, posted on Discover East.</p><Link className="button button-dark" href="/events">View events <span aria-hidden="true">&#8599;</span></Link></div>
      <div className="involved__content section-pad" id="involved"><p className="section-kicker">Get involved</p><h2>Your path starts<br />right here.</h2><ul className="involved__benefits"><li>Build meaningful connections</li><li>Sharpen your engineering skills</li><li>Prepare for professional growth</li></ul><Button href="https://psuharrisburg.campuslabs.com/engage/organization/national-society-of-black-engineers" target="_blank" rel="noreferrer">Join through Discover East <span aria-hidden="true">&#8599;</span><span className="sr-only"> (opens in a new tab)</span></Button></div>
    </section>
  </main><footer className="footer"><p>&copy; 2026 NSBE at Penn State Harrisburg</p></footer></div>;
}
