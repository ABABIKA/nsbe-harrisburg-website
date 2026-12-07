import Link from "next/link";
import { PublicPage } from "@/components/PublicPage";

export const metadata = { title: "Events | NSBE at Penn State Harrisburg", description: "Find upcoming NSBE at Penn State Harrisburg meetings, programs, and events." };

export default function EventsPage() {
  return <PublicPage><article className="public-page">
    <header className="public-page__hero"><p className="section-kicker"><span>02</span> Next up</p><h1>Make space<br /><em>to connect.</em></h1><p className="public-page__intro">Join us for chapter meetings, professional development, service, and community.</p></header>
    <section className="public-section public-section--yellow"><p className="public-eyebrow">Upcoming events</p><h2>There is always room<br />for you here.</h2><div className="event-callout"><p>Events are posted and updated on our Discover East organization page.</p><a className="button button-dark" href="https://psuharrisburg.campuslabs.com/engage/organization/national-society-of-black-engineers" target="_blank" rel="noreferrer">View events on Discover East <span aria-hidden="true">↗</span></a></div></section>
    <section className="public-section public-section--cream"><div className="public-section__grid"><div><p className="public-eyebrow">What to expect</p><h2>Grow together.</h2></div><ul className="public-list"><li>General body meetings and chapter updates</li><li>Engineering study sessions and academic support</li><li>Career preparation and professional development</li><li>Community service and outreach</li></ul></div><Link className="button button-dark" href="/about">Learn about our chapter <span aria-hidden="true">↗</span></Link></section>
  </article></PublicPage>;
}
