import Image from "next/image";
import Link from "next/link";
import { PublicPage } from "@/components/PublicPage";

export const metadata = {
  title: "Officer Board | NSBE at Penn State Harrisburg",
  description: "Meet the 2026 to 2027 executive board of NSBE at Penn State Harrisburg.",
};

interface Officer {
  title: string;
  initials: string;
  // Leave name and photo as null until the officer is confirmed.
  name: string | null;
  study: string | null;
  photo: string | null; // file in public/images/eboard
  linkedin: string | null; // full https:// address, or null
  description: string;
}

// 2026 to 2027 executive board. To add someone, put an 800 x 1000 photo in
// public/images/eboard and fill in their entry below.
const officers: Officer[] = [
  { title: "President", initials: "VF", name: "Victor Fabuluje", study: "Senior, Computer and Data Science", photo: "victor-fabuluje.jpg", linkedin: "https://www.linkedin.com/in/victorfabuluje/",
    description: "Guides the chapter's vision, leads executive board meetings, and represents the chapter on campus and in NSBE." },
  { title: "Vice President", initials: "VP", name: "Robert “Dapo” Arowojolu", study: "Senior, Mechanical Engineering", photo: "robert-arowojolu.jpg", linkedin: "https://www.linkedin.com/in/robert-arowojolu/",
    description: "Supports chapter strategy, coordinates committees, and keeps track of members' Torch Tokens." },
  { title: "Secretary", initials: "S", name: "Daron Nyarko", study: "Senior, Information Sciences and Technology", photo: "daron-nyarko.jpg", linkedin: "https://www.linkedin.com/in/daron-nyarko/",
    description: "Keeps chapter records and meeting notes, and makes sure members get clear announcements." },
  { title: "Treasurer", initials: "T", name: null, study: null, photo: null, linkedin: null,
    description: "Oversees chapter funds, budgets, and reimbursements for programs and events." },
  { title: "Senator", initials: "SN", name: "Kayla Perez", study: "Junior, Enterprise Technology Integration", photo: "kayla-perez.jpg", linkedin: "https://www.linkedin.com/in/kp-psu/",
    description: "Represents the chapter in student government and brings campus updates back to members." },
  { title: "Communications Chair", initials: "C", name: "Timi Olajide", study: "Senior, Computer Science", photo: "timi-olajide.jpg", linkedin: "https://www.linkedin.com/in/oluwatimilehin-olajide/",
    description: "Shares chapter news and keeps members and partners informed about what is coming up." },
  { title: "Programs Co-Chair", initials: "PR", name: "Isiah Milien", study: "Senior, Computer Science", photo: "isiah-milien.jpg", linkedin: "https://www.linkedin.com/in/isiah-milien/",
    description: "Plans and runs chapter events, from professional development to community service." },
  { title: "Programs Co-Chair", initials: "PR", name: "Timothy Fabuluje", study: "Senior, Mathematical Sciences", photo: "timothy-fabuluje.jpg", linkedin: "https://www.linkedin.com/in/timothyfabuluje/",
    description: "Plans and runs chapter events, from professional development to community service." },
  { title: "Torch Chair", initials: "TC", name: "Danae Martin", study: "Senior, English", photo: "danae-martin.jpg", linkedin: "https://www.linkedin.com/in/danae-martin-30816934b/",
    description: "Leads the Torch program and helps members stay engaged and earn recognition." },
  { title: "Social Media Manager", initials: "SM", name: null, study: null, photo: null, linkedin: null,
    description: "Runs the chapter's social media and shows what NSBE at Penn State Harrisburg is up to." },
];

export default function EboardPage() {
  return <PublicPage><article className="public-page officer-board">
    <header className="public-page__hero officer-board__hero"><p className="section-kicker"><span>04</span> Officer Board</p><h1>Meet the student<br /><em>leaders.</em></h1><p className="public-page__intro">Our officer board organizes chapter programming, supports members, and advances the NSBE mission at Penn State Harrisburg.</p></header>
    <section className="public-section public-section--cream">
      <div className="officer-heading"><div><p className="public-eyebrow">2026 to 2027</p><h2>Chapter<br />leadership.</h2><p>The executive board for the 2026 to 2027 school year. No personal contact information is displayed.</p></div>
      <figure className="officer-team"><Image src="/images/gallery/01-executive-board-2026.jpg" alt="The 2026 to 2027 executive board posed together on a stone staircase at night, wearing black NSBE quarter-zips" width={1179} height={1571} sizes="(max-width: 900px) 100vw, 36rem" /></figure></div>
      <div className="officer-grid">{officers.map((o, i) => <article className="officer-card" key={`${o.title}-${i}`}>
        {o.photo && o.name
          ? <Image className="officer-card__photo" src={`/images/eboard/${o.photo}`} alt={`${o.name}, ${o.title}`} width={800} height={1000} sizes="(max-width: 900px) 100vw, 33vw" />
          : <div className="officer-card__placeholder" aria-hidden="true"><span>{o.initials}</span></div>}
        <div className="officer-card__body">
          <p className="officer-card__role">{o.title}</p>
          <h3>{o.name ?? "Coming soon"}</h3>
          {o.study && <p className="officer-card__study">{o.study}</p>}
          <p>{o.description}</p>
          {o.linkedin
            ? <a className="officer-card__link" href={o.linkedin} target="_blank" rel="noreferrer">{o.name} on LinkedIn<span className="sr-only"> (opens in a new tab)</span></a>
            : !o.photo && <small>{o.name ? "Photo to come" : "Name and photo to come"}</small>}
        </div>
      </article>)}</div>
    </section>
    <section className="officer-cta"><h2>Ready to get<br /><em>involved?</em></h2><Link className="button button-dark" href="https://psuharrisburg.campuslabs.com/engage/organization/national-society-of-black-engineers" target="_blank" rel="noreferrer">Join through Discover East <span aria-hidden="true">↗</span></Link></section>
  </article></PublicPage>;
}
