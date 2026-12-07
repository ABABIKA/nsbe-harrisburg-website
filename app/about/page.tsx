import Link from "next/link";
import { PublicPage } from "@/components/PublicPage";

export const metadata = { title: "About | NSBE at Penn State Harrisburg", description: "Learn about NSBE at Penn State Harrisburg's mission, values, and chapter community." };

const values = [
  ["Excellence", "Develop the skills necessary to become high-performing engineering students and professionals."],
  ["Exposure", "Present opportunities in engineering to a diverse cross-section of the Black populace."],
  ["Community", "Create environments that nurture individual growth and collective success."],
  ["Empathy", "Seek a greater understanding of those we serve."],
  ["Leadership", "Groom the future leaders of society through training and executive-level experience."],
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
    <section className="public-section public-section--cream"><div className="public-section__grid"><div><p className="public-eyebrow">Our vision</p><h2>A world where every Black student can see themselves as an engineer.</h2></div><div><p>We envision a world in which engineering is a mainstream word in homes and communities of color, and all Black students can envision themselves as engineers. In this world, Black people exceed parity in entering engineering fields, earning degrees, and succeeding professionally.</p><p className="public-eyebrow">Our mission</p><p>The mission of the National Society of Black Engineers is to increase the number of culturally responsible Black engineers who excel academically, succeed professionally, and positively impact the community.</p></div></div></section>
    <section className="public-section"><p className="public-eyebrow">What guides us</p><h2>Our core values.</h2><div className="public-cards">{values.map(([title, text]) => <div className="public-card" key={title}><h3>{title}</h3><p>{text}</p></div>)}</div></section>
    <section className="public-section public-section--yellow"><div className="public-section__grid"><div><p className="public-eyebrow">Our objectives</p><h2>Purpose<br /><em>in action.</em></h2></div><ul className="public-list">{objectives.map((objective) => <li key={objective}>{objective}</li>)}</ul></div></section>
    <section className="public-section public-section--dark"><p className="public-eyebrow">Get involved</p><h2>Find your place<br />in the <em>community.</em></h2><p>Request us on Engage, follow us on Instagram, and stop by our general body meetings and events.</p><div className="public-actions"><a className="button button-red" href="https://psuharrisburg.campuslabs.com/engage/organization/national-society-of-black-engineers" target="_blank" rel="noreferrer">View us on Engage <span aria-hidden="true">↗</span></a><Link className="button button-outline" href="/events">See upcoming events <span aria-hidden="true">↗</span></Link></div></section>
  </article></PublicPage>;
}
