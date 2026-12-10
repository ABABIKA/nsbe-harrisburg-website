import Image from "next/image";
import { Button } from "./Button";

export function Hero() {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <Image
        className="hero__image"
        src="/images/nsbe-pennstatehbg-logo-transparent.png"
        alt="NSBE Penn State Harrisburg chapter logo"
        width={1254}
        height={1254}
        priority
      />
      <div className="hero__shade" />
      <div className="hero__tags hero-enter">
        <span>Penn State Harrisburg</span>
        <b>Student Chapter</b>
      </div>
      <p className="hero__motto hero-enter">Empowering Black Engineers to Excel</p>
      <h1 className="hero__title hero-enter" id="hero-title">
        <span><b>NSBE</b></span>
        <span className="hero__title-location">@ Penn State</span>
        <span><em>Harrisburg</em></span>
      </h1>
      <div className="hero__actions hero-enter">
        <Button href="https://psuharrisburg.campuslabs.com/engage/organization/national-society-of-black-engineers" target="_blank" rel="noreferrer">
          Join NSBE <span aria-hidden="true">&#8599;</span>
        </Button>
        <Button variant="outline" href="/events">
          View Events <span aria-hidden="true">&#8599;</span>
        </Button>
      </div>
    </section>
  );
}
