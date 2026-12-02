import Link from "next/link";
import { PublicPage } from "@/components/PublicPage";

export const metadata = {
  title: "Officer Board | NSBE Penn State Harrisburg",
  description: "Meet the student leaders of NSBE Penn State Harrisburg.",
};

const officers = [
  ["P", "President", "Officer Name", "Guides the chapter's vision, leads executive board meetings, and represents the chapter on campus and NSBE affairs."],
  ["VP", "Vice President", "Officer Name", "Supports chapter strategy, coordinates committees, and helps ensure programs move from planning to action."],
  ["S", "Secretary", "Officer Name", "Maintains chapter records, meeting notes, announcements, and clear communication for active members."],
  ["T", "Treasurer", "Officer Name", "Oversees chapter funds, budgets, reimbursements, and responsible financial planning for programs and events."],
  ["PR", "Programs Chair", "Officer Name", "Coordinates professional, academic, and community programming that supports the chapter mission."],
  ["M", "Membership Chair", "Officer Name", "Welcomes new members, supports engagement, and helps students find meaningful ways to participate."],
];

export default function EboardPage() {
  return <PublicPage><article className="public-page officer-board">
    <header className="public-page__hero officer-board__hero"><p className="section-kicker"><span>04</span> Officer Board</p><h1>Meet the student<br /><em>leaders.</em></h1><p className="public-page__intro">Our officer board organizes chapter programming, supports members, and advances the NSBE mission at Penn State Harrisburg.</p></header>
    <section className="public-section public-section--cream"><div className="officer-heading"><div><p className="public-eyebrow">Our team</p><h2>Chapter<br />leadership.</h2></div><p>Officer names and approved professional profiles can be added once confirmed by the chapter. No personal contact information is displayed.</p></div><div className="officer-grid">{officers.map(([initials, title, name, description]) => <article className="officer-card" key={title}><div className="officer-card__placeholder"><span>{initials}</span></div><div className="officer-card__body"><p className="officer-card__role">{title}</p><h3>{name}</h3><p>{description}</p><small>Approved profile information to come</small></div></article>)}</div></section>
    <section className="officer-cta"><h2>Ready to get<br /><em>involved?</em></h2><Link className="button button-dark" href="https://psuharrisburg.campuslabs.com/engage/organization/national-society-of-black-engineers" target="_blank" rel="noreferrer">Join through Discover East <span aria-hidden="true">↗</span></Link></section>
  </article></PublicPage>;
}
