"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Section } from "@/components/shared/FormField";
import { goToSignIn } from "@/features/auth/utils";
import { updateRfqPipelineAction } from "./server/actions";
import { rfqStatuses, type RfqStatus } from "./types";
import { STATUS_STYLE } from "./labels";
import { NOTE_MAX } from "./schema";

export function RfqPipelineForm({ rfqId, defaultStatus, defaultNote }: { rfqId: string; defaultStatus: RfqStatus; defaultNote: string }) {
  const router = useRouter();
  const [status, setStatus] = useState<RfqStatus>(defaultStatus);
  const [note, setNote] = useState(defaultNote);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const dirty = status !== defaultStatus || note !== defaultNote;
  const tooLong = note.length > NOTE_MAX;

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (tooLong || saving) return;

    setSaving(true);
    setNotice(null);
    setError(null);
    const result = await updateRfqPipelineAction(rfqId, { status, internalNote: note });
    setSaving(false);

    if (result.ok) {
      setNotice("Saved.");
      router.refresh();
    } else if (result.code === "forbidden") {
      goToSignIn(router);
    } else {
      setError(result.fieldErrors?.internalNote ?? result.message);
    }
  };

  return (
    <Section title="Pipeline" description="Only you and your team see this.">
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="rfq-status" className="mb-1 block text-xs font-bold uppercase text-slate-700">
            Status
          </label>
          <select
            id="rfq-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as RfqStatus)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/30"
          >
            {rfqStatuses.map((s) => (
              <option key={s} value={s}>
                {STATUS_STYLE[s].label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="rfq-note" className="mb-1 block text-xs font-bold uppercase text-slate-700">
            Internal note
          </label>
          <textarea
            id="rfq-note"
            rows={6}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            aria-invalid={tooLong}
            aria-describedby="rfq-note-count"
            placeholder="Calls made, prices quoted, what to follow up..."
            className={`w-full rounded-lg border bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/30 ${
              tooLong ? "border-red-500" : "border-slate-300 focus:border-emerald-600"
            }`}
          />
          <p id="rfq-note-count" className={`mt-1 text-xs ${tooLong ? "font-semibold text-red-600" : "text-slate-500"}`}>
            {note.length} / {NOTE_MAX}
            {tooLong && " (too long)"}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={!dirty || tooLong || saving}
            className="cursor-pointer rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save"}
          </button>
          {dirty && !saving && <span className="text-xs font-semibold text-amber-700">Unsaved changes</span>}
        </div>

        {notice && (
          <p role="status" className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-xs font-semibold text-emerald-900">
            {notice}
          </p>
        )}
        {error && (
          <p role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-xs font-semibold text-red-800">
            {error}
          </p>
        )}
      </form>
    </Section>
  );
}
