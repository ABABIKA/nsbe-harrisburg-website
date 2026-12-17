import PageHeader from "../../../../components/portal/PageHeader";
import { card, darkButton, inputClass } from "../../../../components/portal/styles";
import { requireRole } from "../../../../lib/auth/dal";
import { getStore } from "../../../../lib/db";
import { saveNsbeIdAction } from "./actions";

export const metadata = { title: "NSBE IDs | NSBE at Penn State Harrisburg" };

const NOTICES: Record<string, { ok: boolean; text: string }> = {
  saved: { ok: true, text: "NSBE ID saved." },
  invalid: { ok: false, text: "Use 4 to 20 letters and numbers, with no spaces. Leave the box empty to remove an ID." },
  taken: { ok: false, text: "That NSBE ID is already saved for another member. Check the number." },
  not_found: { ok: false, text: "That member no longer exists." },
  forbidden: { ok: false, text: "Only officers can change NSBE IDs." },
};

const red = "text-[#a3241a]";

export default async function NsbeIdsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; notice?: string | string[] }>;
}) {
  await requireRole("edit_nsbe_id");
  const params = await searchParams;
  const q = ((Array.isArray(params.q) ? params.q[0] : params.q) ?? "").slice(0, 100);
  const noticeKey = Array.isArray(params.notice) ? params.notice[0] : params.notice;
  const notice = noticeKey ? NOTICES[noticeKey] : undefined;
  // Members without an ID come first, so they are easy to work through.
  const members = (await getStore().listUsers(q)).sort(
    (a, b) => Number(a.nsbeId !== null) - Number(b.nsbeId !== null),
  );
  const missing = members.filter((m) => m.nsbeId === null).length;

  return (
    <>
      <PageHeader
        title="NSBE IDs"
        subtitle="Add each member's NSBE ID after they register with NSBE national. Members see it on their profile."
      />

      {notice && (
        <p
          role="status"
          className={`mb-6 rounded-[6px] border-l-4 bg-white px-4 py-3 font-bold ${
            notice.ok ? "border-[color:var(--psu-blue)]" : `border-[color:var(--nsbe-red)] ${red}`
          }`}
        >
          {notice.ok ? "" : "Error: "}
          {notice.text}
        </p>
      )}

      <form method="get" role="search" className="mb-6 flex max-w-xl flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1">
          <label htmlFor="member-q" className="text-sm font-bold">Find a member by name or email</label>
          <input id="member-q" name="q" type="search" defaultValue={q} className={`${inputClass} mt-1`} />
        </div>
        <button type="submit" className={darkButton}>Search</button>
      </form>

      <p className="mb-3 text-sm text-[color:var(--ink-muted)]" role="status">
        {members.length} {members.length === 1 ? "member" : "members"}
        {q ? ` matching "${q}"` : ""}, {missing} without an NSBE ID
      </p>

      <ul className="space-y-4">
        {members.map((m) => (
          <li key={m.id} className={`${card} p-5 ${m.nsbeId ? "" : "border-2 border-[color:var(--nsbe-red)]"}`}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold">{m.name}</h2>
                <p className="text-sm text-[color:var(--ink-muted)]">{m.email}</p>
                <p className={`text-sm font-bold ${m.nsbeId ? "" : red}`}>
                  {m.nsbeId ? `NSBE ID ${m.nsbeId}` : "No NSBE ID on file"}
                </p>
              </div>
              <form action={saveNsbeIdAction} className="flex flex-wrap items-end gap-3">
                <input type="hidden" name="id" value={m.id} />
                <input type="hidden" name="q" value={q} />
                <div>
                  <label htmlFor={`nsbe-${m.id}`} className="text-sm font-bold">
                    NSBE ID for {m.name}
                  </label>
                  <input
                    id={`nsbe-${m.id}`}
                    name="nsbeId"
                    maxLength={20}
                    autoComplete="off"
                    defaultValue={m.nsbeId ?? ""}
                    className={`${inputClass} mt-1 w-56!`}
                  />
                </div>
                <button type="submit" className={darkButton}>Save</button>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
