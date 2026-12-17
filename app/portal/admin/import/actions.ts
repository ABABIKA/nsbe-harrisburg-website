"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "../../../../lib/auth/dal";
import { getStore } from "../../../../lib/db";
import { IMPORT_MESSAGES, MAX_FILE_BYTES, confirmedMessage, parseLinks } from "../../../../lib/torch/form";
import { confirmImport, previewImport, undoAttendanceImport, type PreviewResult } from "../../../../lib/torch/import";

export type ImportState =
  | { stage: "form"; error?: string; values?: { eventName: string; eventDate: string; tokensEach: string } }
  | { stage: "preview"; preview: Extract<PreviewResult, { ok: true }> }
  | { stage: "done"; message: string; linkErrors: string[] };

const text = (v: FormDataEntryValue | null) => (typeof v === "string" ? v : "");

function eventFields(formData: FormData) {
  return {
    eventName: text(formData.get("eventName")),
    eventDate: text(formData.get("eventDate")),
    tokensEach: text(formData.get("tokensEach")),
  };
}

// One action for the whole flow: preview a file, confirm it, or start over.
// Every step re-checks the admin's permission; the tested lib functions check again.
export async function importAction(_state: ImportState, formData: FormData): Promise<ImportState> {
  const actor = await requireRole("import_attendance");
  const step = text(formData.get("step"));
  const event = eventFields(formData);

  if (step === "cancel") return { stage: "form" };

  if (step === "confirm") {
    let rows: unknown = [];
    try {
      rows = JSON.parse(text(formData.get("rows")));
    } catch {
      rows = [];
    }
    const result = await confirmImport(getStore(), actor, event, rows, parseLinks(formData), Date.now());
    if (!result.ok) return { stage: "form", error: IMPORT_MESSAGES[result.error], values: event };
    revalidatePath("/portal/admin/import");
    const s = result.summary;
    return { stage: "done", message: confirmedMessage(s.tokensEach, s.creditedCount, s.savedCount), linkErrors: result.linkErrors };
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { stage: "form", error: IMPORT_MESSAGES.empty, values: event };
  }
  if (file.size > MAX_FILE_BYTES) return { stage: "form", error: IMPORT_MESSAGES.too_large, values: event };
  const preview = await previewImport(getStore(), actor, event, await file.text());
  if (!preview.ok) return { stage: "form", error: IMPORT_MESSAGES[preview.error], values: event };
  return { stage: "preview", preview };
}

export async function undoAction(formData: FormData) {
  const actor = await requireRole("import_attendance");
  const result = await undoAttendanceImport(getStore(), actor, Number(text(formData.get("id"))), Date.now());
  redirect(`/portal/admin/import?notice=${result.ok ? "undone" : result.error}`);
}
