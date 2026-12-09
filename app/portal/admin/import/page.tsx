import PageHeader from "../../../../components/portal/PageHeader";
import ImportForm from "../../../../components/portal/ImportForm";
import { card, darkButton } from "../../../../components/portal/styles";
import { requireRole } from "../../../../lib/auth/dal";
import { getStore } from "../../../../lib/db";
import { IMPORT_MESSAGES } from "../../../../lib/torch/form";
import { undoAction } from "./actions";

export const metadata = { title: "Import Check-ins | NSBE at Penn State Harrisburg" };

const th = "px-3 py-2 text-left text-sm font-bold";
const td = "px-3 py-2 text-sm align-top";

export default async function ImportCheckinsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string | string[] }>;
}) {
  await requireRole("import_attendance");
  const params = await searchParams;
  const key = Array.isArray(params.notice) ? params.notice[0] : params.notice;
  const notice = key === "undone" || key === "not_found" || key === "forbidden" ? key : undefined;
  const store = getStore();
  const [imports, members] = await Promise.all([store.listImports(), store.listUsers()]);

  return (
    <>
      <PageHeader
        title="Import Check-ins"
        subtitle="Upload an event's check-in list to add Torch Tokens. Only the president and vice president can see this page."
      />

      {notice && (
        <p
          role="status"
          className={`mb-6 rounded-[6px] border-l-4 bg-white px-4 py-3 font-bold ${
            notice === "undone" ? "border-[color:var(--psu-blue)]" : "border-[color:var(--nsbe-red)] text-[#7d2118]"
          }`}
        >
          {notice === "undone" ? "" : "Error: "}
          {IMPORT_MESSAGES[notice]}
        </p>
      )}

      <ImportForm members={members.map((m) => ({ id: m.id, name: m.name, email: m.email }))} />

      <section aria-labelledby="past-h" className={`${card} mt-8 p-5`}>
        <h2 id="past-h" className="text-lg font-bold">Past imports</h2>
        {imports.length === 0 ? (
          <p className="mt-2 text-sm text-[color:var(--ink-muted)]">No imports yet.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-[color:var(--line)]">
                  <th scope="col" className={th}>Event</th>
                  <th scope="col" className={th}>Date</th>
                  <th scope="col" className={th}>Tokens each</th>
                  <th scope="col" className={th}>Got tokens</th>
                  <th scope="col" className={th}>Saved</th>
                  <th scope="col" className={th}>Imported by</th>
                  <th scope="col" className={th}>Status</th>
                </tr>
              </thead>
              <tbody>
                {imports.map((i) => (
                  <tr key={i.id} className="border-b border-[color:var(--line)]">
                    <td className={td}>{i.eventName}</td>
                    <td className={td}>{i.eventDate}</td>
                    <td className={td}>{i.tokensEach}</td>
                    <td className={td}>{i.creditedCount}</td>
                    <td className={td}>{i.savedCount}</td>
                    <td className={td}>{i.importedByName}</td>
                    <td className={td}>
                      {i.undoneAt ? (
                        "Undone"
                      ) : (
                        <form action={undoAction} className="flex flex-wrap items-center gap-2">
                          <input type="hidden" name="id" value={i.id} />
                          <label className="flex items-center gap-1">
                            <input type="checkbox" name="sure" required />
                            Yes, take these tokens back
                          </label>
                          <button type="submit" className={darkButton}>
                            Undo<span className="sr-only"> {i.eventName} import</span>
                          </button>
                        </form>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
