import Image from "next/image";
import Link from "next/link";
import { PublicPage } from "@/components/PublicPage";

export const metadata = { title: "About | NSBE at Penn State Harrisburg", description: "Learn about NSBE at Penn State Harrisburg's mission, values, and chapter community." };

// Each value is shown with a chapter photo of that value in action.
const values = [
  { title: "Excellence", text: "Develop the skills necessary to become high-performing engineering students and professionals.", src: "/images/about/convention-stairs.jpg", alt: "Chapter members with convention badges on a staircase at the NSBE Annual Convention" },
  { title: "Exposure", text: "Present opportunities in engineering to a diverse cross-section of the Black populace.", src: "/images/events/afrotech.jpg", alt: "Chapter members with badges taking a group selfie outside the AfroTech conference" },
  { title: "Community", text: "Create environments that nurture individual growth and collective success.", src: "/images/events/cookout.jpg", alt: "Members gathered under a tent around tables of food at the chapter cookout" },
  { title: "Empathy", text: "Seek a greater understanding of those we serve.", src: "/images/events/volunteering.jpg", alt: "Two members raking and leaf-blowing a wooded lot during a volunteer day", position: "center 12%" },
  { title: "Leadership", text: "Groom the future leaders of society through training and executive-level experience.", src: "/images/about/presidents.jpg", alt: "The past and current chapter presidents in NSBE quarter-zips, standing with a guest on campus" },
];
const objectives = [
  "Stimulate and develop student interest in the various engineering disciplines.",
  "Strive to increase the number of minority students studying engineering at both the undergraduate and graduate levels.",
  "Encourage members to seek advanced degrees in engineering or related fields and to obtain professional engineering registrations.",
  "Promote public awareness of engineering and the opportunities for Black people and other minorities in that profession.",
  "Function as a representative body on issues and developments that affect the careers of Black engineers.",
];

export default function AboutPage() {
  return <PublicPage><article className="public-page">
    <header className="public-page__hero"><p className="section-kicker"><span>01</span> About our chapter</p><h1>Engineering a<br /><em>brighter</em> future.</h1><p className="public-page__intro">NSBE at Penn State Harrisburg is a community of students committed to academic excellence, professional success, and positive impact.</p></header>
    <section className="public-section public-section--cream"><div className="public-section__grid about-vision">
      <figure className="about-figure"><Image src="/images/about/convention-group.jpg" alt="Chapter members dressed up in front of the 2026 NSBE Annual Convention backdrop" fill sizes="(max-width: 900px) 100vw, 45vw" /><figcaption>2026 NSBE Annual Convention</figcaption></figure>
      <div><p className="public-eyebrow">Our vision</p><h2>A world where every Black student can see themselves as an engineer.</h2><p className="public-eyebrow">Our mission</p><p className="about-mission">To increase the number of culturally responsible Black engineers who excel academically, succeed professionally, and positively impact the community.</p></div>
    </div></section>
    <section className="public-section"><p className="public-eyebrow">What guides us</p><h2>Our core values.</h2><ul className="value-cards">{values.map((v) => <li className="value-card" key={v.title}><div className="value-card__photo"><Image src={v.src} alt={v.alt} fill sizes="(max-width: 900px) 100vw, 33vw" style={"position" in v ? { objectPosition: v.position } : undefined} /></div><h3>{v.title}</h3><p>{v.text}</p></li>)}</ul></section>
    <section className="public-section public-section--yellow"><div className="public-section__grid"><div><p className="public-eyebrow">Our objectives</p><h2>Purpose<br /><em>in action.</em></h2><figure className="about-figure about-figure--tall"><Image src="/images/events/danger-zone-summit.jpg" alt="A large group of NSBE members in business attire posed on a wide indoor staircase at the Zone Summit" fill sizes="(max-width: 900px) 100vw, 40vw" /><figcaption>NSBE Zone Summit</figcaption></figure></div><ul className="public-list">{objectives.map((objective) => <li key={objective}>{objective}</li>)}</ul></div></section>
    <section className="public-section public-section--dark"><div className="public-section__grid about-join"><div><p className="public-eyebrow">Get involved</p><h2>Find your place<br />in the <em>community.</em></h2><p>Request us on Engage, follow us on Instagram, and stop by our general body meetings and events.</p><div className="public-actions"><a className="button button-red" href="https://psuharrisburg.campuslabs.com/engage/organization/national-society-of-black-engineers" target="_blank" rel="noreferrer">View us on Engage <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a><Link className="button button-outline" href="/events">See upcoming events <span aria-hidden="true">↗</span></Link></div></div><figure className="about-figure"><Image src="/images/about/convention-selfie.jpg" alt="Chapter members crowding into a selfie in front of the 2026 NSBE Annual Convention sign" fill sizes="(max-width: 900px) 100vw, 45vw" /></figure></div></section>
  </article></PublicPage>;
}
