import Link from "next/link";
import { ChapterPhotos } from "@/components/ChapterPhotos";
import { PublicPage } from "@/components/PublicPage";
import { DISCOVER_EAST_URL, classifyEvents, portalContent } from "@/lib/portal/content";
import { formatDate } from "@/lib/portal/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Events | NSBE at Penn State Harrisburg", description: "Find upcoming and past NSBE at Penn State Harrisburg meetings, programs, and events." };

function EventList({ events }: { events: typeof portalContent.events }) {
  if (!events.length) return <p className="event-empty">Nothing to display right now. Check Discover East for official chapter event updates.</p>;
  return <ul className="public-event-list">{events.map((event) => <li className="public-event" key={event.id}>
    <div className="public-event__date"><span>{formatDate(event.date)}</span><span>{event.time}</span></div>
    <div className="public-event__body"><p className="public-event__category">{event.category}{event.isSample && <span className="sample-badge">Sample event</span>}</p><h3>{event.title}</h3><p>{event.summary}</p><p className="public-event__location">{event.location}</p></div>
  </li>)}</ul>;
}

export default function EventsPage() {
  const { upcoming, past } = classifyEvents(portalContent.events);
  const hasSampleEvents = [...upcoming, ...past].some((event) => event.isSample);
  return <PublicPage><article className="public-page">
    <header className="public-page__hero"><p className="section-kicker">Chapter events</p><h1>Make space<br /><em>to connect.</em></h1><p className="public-page__intro">Join us for chapter meetings, professional development, service, and community.</p></header>
    {hasSampleEvents && <p className="events-sample-note public-events-sample-note" role="note">Sample listings are provided for demonstration only. Visit Discover East for confirmed events and registration.</p>}
    <section className="public-section public-section--yellow"><p className="public-eyebrow">Upcoming events</p><h2>There is always room<br />for you here.</h2><EventList events={upcoming} /><a className="button button-dark" href={DISCOVER_EAST_URL} target="_blank" rel="noreferrer">View official events on Discover East <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a></section>
    <section className="public-section public-section--cream"><p className="public-eyebrow">Past events</p><h2>Good work,<br /><em>shared.</em></h2><EventList events={past} /><p className="public-eyebrow grow-together-label">What to expect</p><h2>Grow together.</h2><p className="public-section__lede">Conferences, socials, chapter meetings, and volunteer events give us space to learn and build community.</p><ChapterPhotos label="Past chapter events" /><Link className="button button-dark" href="/about">Learn about our chapter <span aria-hidden="true">→</span></Link></section>
  </article></PublicPage>;
}
