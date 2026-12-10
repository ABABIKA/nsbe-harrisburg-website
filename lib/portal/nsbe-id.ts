import { NsbeIdTakenError, type Store } from "../db/types";

export type NsbeIdResult = { ok: true } | { ok: false; error: "invalid" | "taken" };

// NSBE IDs are letters and digits; we allow 4 to 20 of them.
const NSBE_ID = /^[A-Z0-9]{4,20}$/;

export async function saveNsbeId(store: Store, userId: number, raw: string): Promise<NsbeIdResult> {
  const id = raw.trim().toUpperCase();
  if (!NSBE_ID.test(id)) return { ok: false, error: "invalid" };
  try {
    await store.setNsbeId(userId, id);
    return { ok: true };
  } catch (err) {
    if (err instanceof NsbeIdTakenError) return { ok: false, error: "taken" };
    throw err;
  }
}
