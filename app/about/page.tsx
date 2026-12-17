import Image from "next/image";
import Link from "next/link";
import { PublicPage } from "@/components/PublicPage";
import { PillarsExperience } from "@/components/PillarsExperience";

export const metadata = { title: "About | NSBE at Penn State Harrisburg", description: "Learn about NSBE at Penn State Harrisburg's mission, values, and chapter community." };

// The chapter's three pillars, each shown with a chapter photo.
const pillars = [
  { title: "Setting the Standard", value: "Excellence", text: "We hold ourselves to a high bar in class, at work, and in how we show up for each other.", src: "/images/about/convention-stairs.jpg", alt: "Chapter members with convention badges on a staircase at the NSBE Annual Convention" },
  { title: "Drink the Water", value: "Ownership and accountability", text: "Own your part, follow through, and hold each other to it.", src: "/images/events/volunteering.jpg", alt: "Two members raking and leaf-blowing a wooded lot during a volunteer day", position: "center 12%" },
  { title: "Chapter Visibility", value: "Presence", text: "Be seen on campus and beyond, so every student knows NSBE is here.", src: "/images/events/afrotech.jpg", alt: "Chapter members with badges taking a group selfie outside the AfroTech conference" },
];
const objectives = [
  "Inspire students to explore the diverse disciplines of engineering.",
  "Expand participation in undergraduate and graduate engineering programs among Black students and students from historically underrepresented communities.",
  "Encourage members to pursue advanced degrees, professional certifications, and engineering licensure.",
  "Increase awareness of engineering career pathways and opportunities for Black students and other underrepresented groups.",
  "Advocate for Black engineers on issues that impact their education, professional development, and careers.",
];

// These chapter-facing objectives are adapted wording, not verbatim national NSBE policy.

export default function AboutPage() {
  return <PublicPage><article className="public-page about-page">
    <header className="public-page__hero about-page__hero"><p className="section-kicker">About Our Chapter</p><h1>Engineering a<br /><em>Brighter</em> Future.</h1></header>
    <section className="about-intro-feature" aria-labelledby="who-we-are-title">
      <figure className="about-intro-feature__photo"><span className="about-intro-feature__image"><Image src="/images/about/convention-group.jpg" alt="Chapter members dressed up in front of the 2026 NSBE Annual Convention backdrop" fill fetchPriority="high" sizes="(max-width: 900px) 100vw, 84vw" /></span><figcaption>2026 NSBE Annual Convention</figcaption></figure>
      <div className="about-intro-feature__panel">
        <p className="public-eyebrow">Who we are</p>
        <h2 id="who-we-are-title">More Than Future Engineers.</h2>
        <p>NSBE at Penn State Harrisburg is a community of students committed to academic excellence, professional success, and positive impact.</p>
        <p className="about-intro-feature__identity">Excellence. Ownership. Presence.</p>
      </div>
    </section>
    <section className="public-section public-section--cream about-page__mission" aria-labelledby="mission-title">
      <div className="about-mission__content"><p className="public-eyebrow">Our mission</p><h2 id="mission-title" className="about-mission">To increase the number of culturally responsible Black engineers who excel academically, succeed professionally, and positively impact the community.</h2></div>
    </section>
    <section className="public-section about-page__pillars"><p className="public-eyebrow">What guides us</p><h2>Our pillars.</h2><PillarsExperience pillars={pillars} /></section>
    <section className="public-section public-section--yellow about-page__objectives"><div className="public-section__grid about-objectives"><div><p className="public-eyebrow">Our objectives</p><h2>Purpose<br /><em>in action.</em></h2><figure className="about-figure about-figure--tall"><Image src="/images/events/danger-zone-summit.jpg" alt="A large group of NSBE members in business attire posed on a wide indoor staircase at the Zone Summit" fill sizes="(max-width: 900px) 100vw, 40vw" /><figcaption>NSBE Zone Summit</figcaption></figure></div><ul className="public-list">{objectives.map((objective) => <li key={objective}>{objective}</li>)}</ul></div></section>
    <section className="public-section public-section--dark"><div className="public-section__grid about-join"><div><p className="public-eyebrow">Get involved</p><h2>BE PART OF WHAT<br />COMES NEXT.</h2><p>Connect with our chapter on Discover East, follow us on Instagram, and join us at our general body meetings and events.</p><div className="about-join__actions"><a className="button button-red" href="https://psuharrisburg.campuslabs.com/engage/organization/national-society-of-black-engineers" target="_blank" rel="noreferrer">Join through Discover East <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a><Link className="button button-outline" href="/events">Explore upcoming events <span aria-hidden="true">→</span></Link><a className="about-join__social" href="https://www.instagram.com/nsbepsh/" target="_blank" rel="noreferrer">Follow us on Instagram <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a></div></div><figure className="about-figure"><Image src="/images/about/convention-selfie.jpg" alt="Chapter members crowding into a selfie in front of the 2026 NSBE Annual Convention sign" fill sizes="(max-width: 900px) 100vw, 45vw" /></figure></div></section>
  </article></PublicPage>;
}
