// src/components/StagePreviewModal.tsx
import React, { useState } from "react";
import { StageAI } from "@/lib/aiApi";

type Props = {
  open: boolean;
  onClose: () => void;
  stages: StageAI[];
  onConfirmSave: () => Promise<void>; // parent will handle creating state + saving stages
};

export default function StagePreviewModal({
  open,
  onClose,
  stages,
  onConfirmSave,
}: Props) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleSave() {
    setError(null);
    setSaving(true);
    try {
      await onConfirmSave();
      setSaving(false);
      onClose();
    } catch (err: any) {
      console.error(err);
      setError(err?.message ?? "Failed to save stages");
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/35" onClick={onClose} />
      <div className="relative w-full max-w-3xl mx-4">
        <div className="bg-card rounded-lg shadow-lg border p-4 max-h-[70vh] overflow-auto">
          <h3 className="text-lg font-semibold mb-2">
            AI suggested stages — preview
          </h3>
          <p className="text-sm text-muted-foreground mb-3">
            These stages are suggested by AI and will only be saved once you
            confirm below.
          </p>

          <div className="space-y-2 mb-3">
            {stages.map((st, idx) => (
              <div key={st.id ?? idx} className="border rounded p-3">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-semibold">
                      {st.name ?? `Stage ${idx + 1}`}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Order: {st.orderIndex ?? idx + 1}
                    </div>
                  </div>

                  <div className="text-right text-xs">
                    <div>Process: {st.stageTime ?? "—"}m</div>
                    <div>Wait: {st.waitTime ?? "—"}m</div>
                    <div>Occur: {st.occurrences ?? "—"}</div>
                  </div>
                </div>

                <div className="mt-2 text-sm text-muted-foreground">
                  <div>Tech: {st.technology ?? "—"}</div>
                  <div>People: {st.people ?? "—"}</div>
                  {st.process && <div>Process: {st.process}</div>}
                </div>
              </div>
            ))}
          </div>

          {error && <div className="text-red-600 text-sm mb-3">{error}</div>}

          <div className="flex justify-end gap-2">
            <button
              className="btn btn-outline"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? "Saving..." : "Save stages"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
