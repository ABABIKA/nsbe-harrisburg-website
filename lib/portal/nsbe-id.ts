import { can } from "../auth/roles";
import { NsbeIdTakenError, type Store, type User } from "../db/types";

export type NsbeIdResult =
  | { ok: true }
  | { ok: false; error: "forbidden" | "not_found" | "invalid" | "taken" };

// NSBE IDs are letters and digits; we allow 4 to 20 of them.
const NSBE_ID = /^[A-Z0-9]{4,20}$/;

// Officers (the Torch Chair handles registration) and admins type in a
// member's NSBE ID. An empty box clears it. Permission comes from the role
// stored in the database now, so a demoted officer loses it at once.
export async function saveNsbeId(
  store: Store,
  actor: User,
  targetId: number,
  raw: string,
): Promise<NsbeIdResult> {
  const current = await store.findUserById(actor.id);
  if (!current || !can(current.role, "edit_nsbe_id")) return { ok: false, error: "forbidden" };
  if (!(await store.findUserById(targetId))) return { ok: false, error: "not_found" };
  const id = raw.trim().toUpperCase();
  if (id !== "" && !NSBE_ID.test(id)) return { ok: false, error: "invalid" };
  try {
    await store.setNsbeId(targetId, id === "" ? null : id);
    return { ok: true };
  } catch (err) {
    if (err instanceof NsbeIdTakenError) return { ok: false, error: "taken" };
    throw err;
  }
}
