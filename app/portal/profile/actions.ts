"use server";

import { redirect } from "next/navigation";
import { verifySession } from "../../../lib/auth/dal";
import { getStore } from "../../../lib/db";
import { saveNsbeId } from "../../../lib/portal/nsbe-id";

// A member can only set their own NSBE ID: the id comes from the session.
export async function saveNsbeIdAction(formData: FormData) {
  const user = await verifySession();
  const raw = formData.get("nsbeId");
  const result = await saveNsbeId(getStore(), user.id, typeof raw === "string" ? raw : "");
  redirect(`/portal/profile?notice=${result.ok ? "saved" : result.error}`);
}
