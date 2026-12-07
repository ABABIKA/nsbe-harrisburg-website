import { PublicPage } from "@/components/PublicPage";

export const metadata = { title: "Get Involved | NSBE at Penn State Harrisburg", description: "Stay connected with NSBE at Penn State Harrisburg." };
const resources = [
  ["Discover East", "Our official page for events, news, and joining NSBE.", "https://psuharrisburg.campuslabs.com/engage/organization/national-society-of-black-engineers"],
  ["LinkedIn", "Professional updates and opportunities.", "https://www.linkedin.com/company/nsbe-pennstatehbg/posts/"],
  ["Instagram", "@nsbepsh: photos, announcements, and meeting reminders.", "https://www.instagram.com/nsbepsh/"],
  ["TikTok", "@nsbepsh: short videos from our events.", "https://www.tiktok.com/@nsbepsh"],
];

export default function ResourcesPage() {
  return <PublicPage><article className="public-page">
    <header className="public-page__hero"><p className="section-kicker"><span>03</span> Get involved</p><h1>Stay<br /><em>connected.</em></h1><p className="public-page__intro">Follow NSBE at Penn State Harrisburg for chapter updates, opportunities, and ways to get involved.</p></header>
    <section className="public-section public-section--cream"><p className="public-eyebrow">Chapter resources</p><h2>Find us<br />where you are.</h2><div className="public-cards">{resources.map(([title, text, href]) => <a className="public-card public-card--link" href={href} key={title} target="_blank" rel="noreferrer"><h3>{title} <span aria-hidden="true">↗</span></h3><p>{text}</p></a>)}</div></section>
  </article></PublicPage>;
}
