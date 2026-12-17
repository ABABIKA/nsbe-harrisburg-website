import ExternalLink from "../../../components/portal/ExternalLink";
import PageHeader from "../../../components/portal/PageHeader";
import { card, dateRule, displayFont } from "../../../components/portal/styles";
import { verifySession } from "../../../lib/auth/dal";
import { classifyEvents, DISCOVER_EAST_URL, portalContent } from "../../../lib/portal/content";
import { dateParts } from "../../../lib/portal/format";

export const metadata = { title: "Events | NSBE at Penn State Harrisburg" };

export default async function EventsPage() {
  await verifySession();
  const { upcoming } = classifyEvents(portalContent.events);
  return (
    <>
      <PageHeader
        title="Events"
        subtitle="Chapter meetings, study sessions, and service events. Attending earns Torch Tokens."
      />
      {upcoming.some((event) => event.isSample) && (
        <p role="note" className={`${card} mb-5 border-l-4 border-[color:var(--psu-blue)] p-4 text-sm text-[color:var(--ink-muted)]`}>
          Sample listings are provided for demonstration only. Visit Discover East for confirmed events and registration.
        </p>
      )}
      <ul className="space-y-4">
        {upcoming.length === 0 ? <li className={`${card} p-5 text-[color:var(--ink-muted)]`}>No upcoming events are listed right now. Check Discover East for official updates.</li> : upcoming.map((e) => {
          const d = dateParts(e.date);
          return (
            <li key={e.id} className={`${card} flex flex-wrap items-center gap-5 p-5`}>
              <div
                className={`flex h-20 w-20 shrink-0 flex-col items-center justify-center border border-[color:var(--line)] ${dateRule} bg-[color:var(--paper)] text-center leading-none text-[color:var(--psu-navy)]`}
              >
                <span className={`${displayFont} text-3xl`}>{d.day}</span>
                <span className="mt-1 text-xs font-bold">{d.month}</span>
                <span className="text-[10px]">{d.year}</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold uppercase tracking-wide">{e.category}</p>
                <h2 className={`${displayFont} mt-1 text-3xl leading-none`}>{e.title}</h2>
                <p className="mt-2 max-w-2xl text-[color:var(--ink-muted)]">{e.summary}</p>
                {e.isSample && <p className="mt-1 text-xs font-bold text-[color:var(--psu-blue)]">Sample event · not confirmed</p>}
                <p className="mt-2 text-sm font-bold">
                  {e.time}
                  <span className="mx-2 font-normal" aria-hidden="true">|</span>
                  {e.location}
                </p>
              </div>
              <ExternalLink href={DISCOVER_EAST_URL}>Event details</ExternalLink>
            </li>
          );
        })}
      </ul>
    </>
  );
}
