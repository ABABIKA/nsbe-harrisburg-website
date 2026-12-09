"use client";

import { useActionState, useEffect, useRef } from "react";
import { importAction, type ImportState } from "../../app/portal/admin/import/actions";
import type { RowStatus } from "../../lib/torch/import";
import { IMPORT_START_DATE } from "../../lib/torch/rules";
import { card, darkButton, inputClass, outlineButton } from "./styles";

type Member = { id: number; name: string; email: string };

const STATUS_TEXT: Record<RowStatus, string> = {
  credit: "Gets tokens",
  no_account: "No account yet",
  already_counted: "Already counted",
};

const th = "px-3 py-2 text-left text-sm font-bold";
const td = "px-3 py-2 text-sm align-top";

export default function ImportForm({ members }: { members: Member[] }) {
  const [state, action, pending] = useActionState<ImportState, FormData>(importAction, { stage: "form" });
  const message = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);

  // Move focus to the new screen's heading or message so keyboard and
  // screen reader users know the step changed.
  useEffect(() => {
    // Leave focus alone on first load; after that, every step change moves it.
    if (first.current) {
      first.current = false;
      return;
    }
    (message.current ?? heading.current)?.focus();
  }, [state]);

  if (state.stage === "done") {
    return (
      <section className={`${card} p-5`}>
        <div ref={message} tabIndex={-1} role="status" className="rounded-[6px] border-l-4 border-[color:var(--psu-blue)] bg-white px-4 py-3 font-bold">
          {state.message}
          {state.linkErrors.length > 0 && (
            <p className="mt-2 font-normal">
              These could not be linked, so they were saved without an account: {state.linkErrors.join(", ")}
            </p>
          )}
        </div>
        <form action={action} className="mt-4">
          <input type="hidden" name="step" value="cancel" />
          <button type="submit" className={darkButton}>Import another event</button>
        </form>
      </section>
    );
  }

  if (state.stage === "preview") {
    const { event, rows, counts, skipped, similar } = state.preview;
    return (
      <section aria-labelledby="preview-h" className={`${card} p-5`}>
        <div ref={message} tabIndex={-1}>
          <h2 id="preview-h" className="text-lg font-bold">
            Check before importing: {event.eventName}, {event.eventDate}
          </h2>
          <p className="mt-2" role="status">
            {counts.credit} {counts.credit === 1 ? "member gets" : "members get"} {event.tokensEach}{" "}
            {event.tokensEach === 1 ? "token" : "tokens"}. {counts.no_account} with no account yet will be saved.{" "}
            {counts.already_counted} already counted.
            {skipped > 0 ? ` ${skipped} ${skipped === 1 ? "row" : "rows"} had no valid email and will be skipped.` : ""}
          </p>
          {similar && (
            <p className="mt-3 rounded-[6px] border-l-4 border-[color:var(--nsbe-red)] bg-white px-4 py-3 font-bold text-[#7d2118]">
              Warning: {similar.overlap}% of these people were already imported for &ldquo;{similar.eventName}&rdquo; on
              the same date. If it&apos;s the same event, cancel to avoid counting twice.
            </p>
          )}
        </div>
        <form action={action} className="mt-4">
          <input type="hidden" name="step" value="confirm" />
          <input type="hidden" name="eventName" value={event.eventName} />
          <input type="hidden" name="eventDate" value={event.eventDate} />
          <input type="hidden" name="tokensEach" value={event.tokensEach} />
          <input type="hidden" name="rows" value={JSON.stringify(rows.map(({ email, name }) => ({ email, name })))} />

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <caption className="sr-only">Everyone in the file and what will happen</caption>
              <thead>
                <tr className="border-b border-[color:var(--line)]">
                  <th scope="col" className={th}>Name</th>
                  <th scope="col" className={th}>Email</th>
                  <th scope="col" className={th}>Status</th>
                  <th scope="col" className={th}>Link to member</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.email} className="border-b border-[color:var(--line)]">
                    <td className={td}>{r.name || "(no name)"}</td>
                    <td className={td}>{r.email}</td>
                    <td className={td}>
                      {STATUS_TEXT[r.status]}
                      {r.memberName && r.status === "credit" ? ` (${r.memberName})` : ""}
                    </td>
                    <td className={td}>
                      {r.status === "no_account" && (
                        <>
                          <label htmlFor={`link-${r.email}`} className="sr-only">
                            Link {r.email} to a member
                          </label>
                          <select id={`link-${r.email}`} name={`link:${r.email}`} defaultValue="" className={inputClass}>
                            <option value="">No link</option>
                            {members.map((m) => (
                              <option key={m.id} value={m.id}>
                                {m.name} ({m.email})
                              </option>
                            ))}
                          </select>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-wrap gap-3">
            <button type="submit" className={darkButton} disabled={pending}>
              {pending ? "Importing..." : "Confirm import"}
            </button>
          </div>
        </form>
        <form action={action} className="mt-3">
          <input type="hidden" name="step" value="cancel" />
          <button type="submit" className={outlineButton}>Cancel</button>
        </form>
      </section>
    );
  }

  const v = state.values;
  return (
    <section aria-labelledby="upload-h" className={`${card} p-5`}>
      <h2 id="upload-h" ref={state.error ? undefined : heading} tabIndex={-1} className="text-lg font-bold">
        Upload a check-in list
      </h2>
      <p className="mt-1 text-sm text-[color:var(--ink-muted)]">
        A CSV file with an Email column, like the attendance download from Discover East. Nothing changes until you
        confirm.
      </p>
      {state.error && (
        <div ref={message} tabIndex={-1} role="alert" className="mt-3 rounded-[6px] border-l-4 border-[color:var(--nsbe-red)] bg-white px-4 py-3 font-bold text-[#7d2118]">
          Error: {state.error}
        </div>
      )}
      <form action={action} className="mt-4 grid gap-4 md:grid-cols-2">
        <input type="hidden" name="step" value="preview" />
        <div>
          <label htmlFor="eventName" className="text-sm font-bold">Event name</label>
          <input id="eventName" name="eventName" required maxLength={100} defaultValue={v?.eventName} className={`${inputClass} mt-1`} />
        </div>
        <div>
          <label htmlFor="eventDate" className="text-sm font-bold">Event date</label>
          <input id="eventDate" name="eventDate" type="date" required min={IMPORT_START_DATE} defaultValue={v?.eventDate} className={`${inputClass} mt-1`} />
        </div>
        <div>
          <label htmlFor="tokensEach" className="text-sm font-bold">Tokens per check-in</label>
          <input id="tokensEach" name="tokensEach" type="number" inputMode="numeric" min={1} max={10} step={1} defaultValue={v?.tokensEach || "1"} className={`${inputClass} mt-1`} />
        </div>
        <div>
          <label htmlFor="file" className="text-sm font-bold">Check-in file (CSV)</label>
          <input id="file" name="file" type="file" accept=".csv,text/csv" required className={`${inputClass} mt-1`} />
        </div>
        <div className="md:col-span-2">
          <button type="submit" className={darkButton} disabled={pending}>
            {pending ? "Reading file..." : "Preview"}
          </button>
        </div>
      </form>
    </section>
  );
}
