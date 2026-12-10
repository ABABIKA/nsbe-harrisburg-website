import PageHeader from "../../../components/portal/PageHeader";
import { card } from "../../../components/portal/styles";
import { verifySession } from "../../../lib/auth/dal";
import { roleLabel } from "../../../lib/portal/format";

export const metadata = { title: "Member Profile | NSBE at Penn State Harrisburg" };

const red = "text-[#a3241a]";

export default async function ProfilePage() {
  const user = await verifySession();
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

      <section
        aria-labelledby="nsbe-h"
        className={`${card} mb-6 max-w-2xl p-6 ${missing ? "border-2 border-[color:var(--nsbe-red)]" : ""}`}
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
        {missing && (
          <p className="mt-2">Ask the Torch Chair to add it.</p>
        )}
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
