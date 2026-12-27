"use client";

import { FormMessage } from "@/components/shared/admin/kit";
import { buttonPrimary } from "@/components/shared/admin/styles";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Section, inputClass } from "@/components/shared/FormField";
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
          <label htmlFor="rfq-status" className="mb-1 block text-sm font-semibold text-fg">
            Status
          </label>
          <select id="rfq-status" value={status} onChange={(e) => setStatus(e.target.value as RfqStatus)} className={inputClass()}>
            {rfqStatuses.map((s) => (
              <option key={s} value={s}>
                {STATUS_STYLE[s].label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="rfq-note" className="mb-1 block text-sm font-semibold text-fg">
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
            className={inputClass(tooLong)}
          />
          <p id="rfq-note-count" className={`mt-1 text-xs ${tooLong ? "font-semibold text-red-600 dark:text-red-300" : "text-fg-soft"}`}>
            {note.length} / {NOTE_MAX}
            {tooLong && " (too long)"}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" disabled={!dirty || tooLong || saving} className={buttonPrimary}>
            {saving ? "Saving..." : "Save"}
          </button>
          {dirty && !saving && <span className="text-xs font-semibold text-crane-deep">Unsaved changes</span>}
        </div>

        {notice && <FormMessage>{notice}</FormMessage>}
        {error && <FormMessage error>{error}</FormMessage>}
      </form>
    </Section>
  );
}
