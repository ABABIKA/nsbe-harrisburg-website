import Image from "next/image";
import { Button } from "./Button";

const DISCOVER_EAST = "https://psuharrisburg.campuslabs.com/engage/organization/national-society-of-black-engineers";

// Photo-led hero: the chapter name on navy beside the executive board photo.
// To use a different photo, change HERO_PHOTO (keep it in public/images/gallery).
const HERO_PHOTO = "/images/gallery/02-executive-board-steps.jpg";

export function Hero() {
  return <section className="hero" id="top" aria-labelledby="hero-title">
    <div className="hero__copy on-dark">
      <p className="hero__badge">NSBE at Penn State Harrisburg</p>
      <h1 className="hero__title" id="hero-title">National Society<br />of Black Engineers</h1>
      <span className="hero__rule" aria-hidden="true" />
      <p className="hero__chapter">Penn State Harrisburg Chapter</p>
      <p className="hero__lede">Excellence, ownership, presence. A home for Black engineers and technologists on the Middletown campus.</p>
      <div className="hero__actions">
        <Button href={DISCOVER_EAST} target="_blank" rel="noreferrer">Join NSBE <span aria-hidden="true">&#8599;</span><span className="sr-only"> (opens in a new tab)</span></Button>
        <Button variant="outline" href="/events">View events</Button>
      </div>
    </div>
    <figure className="hero__photo">
      <Image src={HERO_PHOTO} alt="The 2026 to 2027 executive board standing on stone steps at night in matching black NSBE quarter-zips" fill fetchPriority="high" loading="eager" sizes="(max-width: 53.125rem) 100vw, 50vw" />
      <figcaption>2026&ndash;2027 E-Board</figcaption>
    </figure>
  </section>;
}
