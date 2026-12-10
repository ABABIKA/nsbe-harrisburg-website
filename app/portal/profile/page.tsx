import PageHeader from "../../../components/portal/PageHeader";
import { card, darkButton, inputClass } from "../../../components/portal/styles";
import { verifySession } from "../../../lib/auth/dal";
import { roleLabel } from "../../../lib/portal/format";
import { saveNsbeIdAction } from "./actions";

export const metadata = { title: "Member Profile | NSBE at Penn State Harrisburg" };

const NOTICES: Record<string, { ok: boolean; text: string }> = {
  saved: { ok: true, text: "NSBE ID saved." },
  invalid: { ok: false, text: "Enter your NSBE ID using 4 to 20 letters and numbers, with no spaces." },
  taken: { ok: false, text: "That NSBE ID is already on another member's profile. Check the number, or ask a chapter officer." },
};

const red = "text-[#a3241a]";

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string | string[] }>;
}) {
  const user = await verifySession();
  const params = await searchParams;
  const noticeKey = Array.isArray(params.notice) ? params.notice[0] : params.notice;
  const notice = noticeKey ? NOTICES[noticeKey] : undefined;
  const missing = user.nsbeId === null;

  const rows: [string, string][] = [
    ["Name", user.name],
    ["Email", user.email],
    ["Role", user.role === "member" ? "Member" : user.role === "officer" ? "Officer" : "Admin"],
    ["Position", user.role === "member" ? "None" : roleLabel(user.role, user.title)],
    ["Torch Tokens", String(user.tokens)],
  ];
  return (
    <>
      <PageHeader title="Member Profile" subtitle="Your account details." />

      {notice && (
        <p
          role="status"
          className={`mb-6 max-w-2xl rounded-[6px] border-l-4 bg-white px-4 py-3 font-bold ${
            notice.ok ? "border-[color:var(--psu-blue)]" : `border-[color:var(--nsbe-red)] ${red}`
          }`}
        >
          {notice.ok ? "" : "Error: "}
          {notice.text}
        </p>
      )}

      <section
        aria-labelledby="nsbe-h"
        className={`${card} mb-6 max-w-2xl p-6 ${missing ? "border-2 border-[color:var(--nsbe-red)] bg-[#fdf1f0]" : ""}`}
      >
        <h2 id="nsbe-h" className={`flex items-center gap-2 text-lg font-bold ${missing ? red : ""}`}>
          {missing && (
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6 shrink-0" fill="currentColor">
              <path d="M12 2 1 21h22L12 2Zm1 15h-2v-2h2v2Zm0-4h-2V9h2v4Z" />
            </svg>
          )}
          NSBE ID
        </h2>
        {missing ? (
          <p className={`mt-1 text-xl font-extrabold ${red}`}>No NSBE ID on file</p>
        ) : (
          <p className="mt-1 text-xl font-extrabold">{user.nsbeId}</p>
        )}
        <form action={saveNsbeIdAction} className="mt-4 flex max-w-md flex-wrap items-end gap-3">
          <div className="min-w-0 flex-1">
            <label htmlFor="nsbe-id" className="text-sm font-bold">
              {missing ? "Add your NSBE ID" : "Change your NSBE ID"}
            </label>
            <input
              id="nsbe-id"
              name="nsbeId"
              required
              maxLength={20}
              autoComplete="off"
              aria-describedby="nsbe-id-hint"
              defaultValue={user.nsbeId ?? ""}
              className={`${inputClass} mt-1`}
            />
            <p id="nsbe-id-hint" className="mt-1 text-sm text-[color:var(--ink-muted)]">
              Your member ID from your national NSBE account.
            </p>
          </div>
          <button type="submit" className={darkButton}>Save</button>
        </form>
      </section>

      <section aria-labelledby="details-h" className={`${card} max-w-2xl p-6`}>
        <h2 id="details-h" className="sr-only">Account details</h2>
        <dl className="divide-y divide-[color:var(--line)]">
          {rows.map(([k, v]) => (
            <div key={k} className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr]">
              <dt className="text-sm font-bold text-[color:var(--ink-muted)]">{k}</dt>
              <dd className="break-words font-bold">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-sm text-[color:var(--ink-muted)]">
          To correct your name or email, or to change your position, ask a chapter officer.
        </p>
      </section>
    </>
  );
}
