import Link from "next/link";
import ExternalLink from "../../../components/portal/ExternalLink";
import PageHeader from "../../../components/portal/PageHeader";
import { card, dateRule, displayFont, outlineButton, textLink } from "../../../components/portal/styles";
import { verifySession } from "../../../lib/auth/dal";
import { getStore } from "../../../lib/db";
import {
  CONFERENCE_TOKEN_GOAL,
  DISCOVER_EAST_URL,
  classifyEvents,
  portalContent,
} from "../../../lib/portal/content";
import { dateParts, firstName, formatDate, formatTimestamp, roleLabel, tokensToGoal } from "../../../lib/portal/format";

export const metadata = { title: "Dashboard | NSBE at Penn State Harrisburg" };

export default async function DashboardPage() {
  const user = await verifySession();
  const { upcoming } = classifyEvents(portalContent.events);
  const events = upcoming.slice(0, 3);
  const announcements = (await getStore().listAnnouncements()).slice(0, 3);

  return (
    <>
      <PageHeader
        title={`Welcome back, ${firstName(user.name)}`}
        subtitle="Your central hub for chapter updates, opportunities, and membership information."
      />

      {user.tokens === 0 && (
        <p
          role="status"
          className="mb-6 rounded-[6px] border-l-4 border-[color:var(--psu-blue)] bg-white px-4 py-3"
        >
          Attendance is credited when an admin imports and confirms the event check-in file using the
          email on your account. If an event is missing, contact an admin to review the import.
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <section aria-labelledby="membership-h" className={`${card} p-5`}>
          <h2 id="membership-h" className="text-xs font-bold uppercase tracking-widest text-[color:var(--ink-muted)]">
            Membership status
          </h2>
          <p className="mt-3 text-3xl font-extrabold text-[color:var(--psu-navy)]">{roleLabel(user.role, user.title)}</p>
          <p className="mt-2 text-sm text-[color:var(--ink-muted)]">
            National dues are tracked through your NSBE national account.
          </p>
          <Link href="/portal/profile" className={`${textLink} mt-4 inline-block text-sm`}>
            View profile
          </Link>
        </section>

        <section aria-labelledby="tokens-h" className={`${card} p-5`}>
          <h2 id="tokens-h" className="text-xs font-bold uppercase tracking-widest text-[color:var(--ink-muted)]">
            Torch Tokens
          </h2>
          <p className="mt-3 text-3xl font-extrabold">
            {user.tokens} <span className="text-lg font-bold">tokens earned</span>
          </p>
          <p className="mt-2 text-sm text-[color:var(--ink-muted)]">Earned by attending events.</p>
          <div aria-hidden="true" className="mt-4 h-2.5 overflow-hidden rounded-full bg-[#e3eefa]">
            <div
              className="h-full rounded-full bg-[color:var(--torch-gold)]"
              style={{ width: `${Math.min(100, (user.tokens / CONFERENCE_TOKEN_GOAL) * 100)}%` }}
            />
          </div>
          <p className="mt-2 text-sm font-bold text-[color:var(--psu-navy)]">
            {tokensToGoal(user.tokens, CONFERENCE_TOKEN_GOAL)}
          </p>
          <div>
            <Link href="/portal/torch-tokens" className={`${textLink} mt-4 inline-block text-sm`}>
              How tokens work
            </Link>
          </div>
        </section>

        <section
          aria-labelledby="meeting-h"
          className="rounded-[6px] bg-[color:var(--psu-blue)] p-5 text-white"
        >
          <h2 id="meeting-h" className="text-xs font-bold uppercase tracking-widest text-[color:var(--psu-pugh)]">
            Next chapter event
          </h2>
          {upcoming[0] ? <>
            <p className="mt-3 text-3xl font-extrabold">{upcoming[0].title}</p>
            <p className="mt-2 text-sm text-white/85">{formatDate(upcoming[0].date)}, {upcoming[0].time}<br />{upcoming[0].location}</p>
            {upcoming[0].isSample && <p className="mt-2 text-xs font-bold text-white">Sample listing · not confirmed</p>}
            <p className="mt-2 text-sm font-bold text-white">Attending earns Torch Tokens</p>
          </> : <p className="mt-3 text-sm text-white/85">No upcoming events are listed. Check Discover East for official announcements and registration.</p>}
          <Link
            href="/portal/events"
            className="mt-4 inline-block rounded-[8px] border border-white/60 px-4 py-2 text-sm! font-bold! text-white! underline-offset-2 hover:bg-white/10 focus:outline-none focus-visible:ring-4 focus-visible:ring-[color:var(--focus-dark)]"
          >
            View event details
          </Link>
        </section>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <section aria-labelledby="events-h" className={`${card} p-5`}>
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="events-h" className="text-xl font-bold">Upcoming Events</h2>
            <Link href="/portal/events" className={`${textLink} text-sm`}>View calendar</Link>
          </div>
          <ul className="mt-4 divide-y divide-[color:var(--line)]">
            {events.length === 0 ? <li className="py-3 text-sm text-[color:var(--ink-muted)]">No upcoming events right now. Check Discover East for official updates.</li> : events.map((e) => {
              const d = dateParts(e.date);
              return (
                <li key={e.id} className="flex flex-wrap items-center gap-4 py-3">
                  <div
                    className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center border border-[color:var(--line)] ${dateRule} bg-[color:var(--paper)] text-center leading-none text-[color:var(--psu-navy)]`}
                  >
                    <span className={`${displayFont} text-xl`}>{d.day}</span>
                    <span className="text-[10px] font-bold">{d.month}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{e.title}</p>
                    <p className="text-sm text-[color:var(--ink-muted)]">
                      {formatDate(e.date)}, {e.time}, {e.location}
                    </p>
                    {e.isSample && <p className="text-xs font-bold text-[color:var(--psu-blue)]">Sample event · not confirmed</p>}
                  </div>
                  <ExternalLink href={DISCOVER_EAST_URL} className={outlineButton}>
                    View on Discover East
                  </ExternalLink>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="ann-h" className={`${card} p-5`}>
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="ann-h" className="text-xl font-bold">Announcements</h2>
            <Link href="/portal/announcements" className={`${textLink} text-sm`}>See all</Link>
          </div>
          {announcements.length === 0 ? (
            <p className="mt-4 text-[color:var(--ink-muted)]">No announcements yet. Check back soon.</p>
          ) : (
            <ul className="mt-4 space-y-4">
              {announcements.map((a) => (
                <li key={a.id}>
                  <p className="flex flex-wrap items-center gap-2 text-xs text-[color:var(--ink-muted)]">
                    {a.pinned && (
                      <span className="rounded-[3px] bg-[#e3eefa] px-1.5 py-0.5 font-bold text-[color:var(--psu-blue)]">
                        PINNED
                      </span>
                    )}
                    {roleLabel(a.authorRole, a.authorTitle)}, {formatTimestamp(a.createdAt)}
                  </p>
                  <p className="mt-1 font-bold">{a.title}</p>
                  <p className="line-clamp-3 whitespace-pre-line text-sm text-[color:var(--ink-muted)]">{a.body}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
