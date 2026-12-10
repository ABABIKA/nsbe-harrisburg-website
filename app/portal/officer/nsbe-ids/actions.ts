"use server";

import { redirect } from "next/navigation";
import { requireRole } from "../../../../lib/auth/dal";
import { getStore } from "../../../../lib/db";
import { saveNsbeId } from "../../../../lib/portal/nsbe-id";

const text = (v: FormDataEntryValue | null) => (typeof v === "string" ? v : "");

export async function saveNsbeIdAction(formData: FormData) {
  const actor = await requireRole("edit_nsbe_id");
  const result = await saveNsbeId(getStore(), actor, Number(text(formData.get("id"))), text(formData.get("nsbeId")));
  const params = new URLSearchParams();
  const q = text(formData.get("q")).slice(0, 100);
  if (q) params.set("q", q);
  params.set("notice", result.ok ? "saved" : result.error);
  redirect(`/portal/officer/nsbe-ids?${params.toString()}`);
}
