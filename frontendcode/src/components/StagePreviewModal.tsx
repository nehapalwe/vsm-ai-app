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
    <div className="fixed inset-0 z-[60] flex items-center justify-center animate-in fade-in duration-200">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-4xl mx-4 animate-in zoom-in-95 duration-200">
        <div className="bg-card rounded-xl shadow-2xl border border-border/50 p-6 max-h-[85vh] overflow-hidden flex flex-col">
          <div className="mb-5">
            <h3 className="text-2xl font-bold mb-2 flex items-center gap-2">
              <span className="text-3xl">✨</span>
              AI-Generated Stages Preview
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Review the AI-generated stages below. These are intelligent suggestions based on your project description. You can save them all at once or go back to refine your input.
            </p>
          </div>

          <div className="flex-1 overflow-y-auto pr-2 space-y-3 mb-5">
            {stages.map((st, idx) => (
              <div 
                key={st.id ?? idx} 
                className="border border-border/50 rounded-lg p-4 bg-muted/20 hover:bg-muted/40 transition-colors"
              >
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold">
                        {idx + 1}
                      </span>
                      <h4 className="font-semibold text-lg text-foreground">
                        {st.name ?? `Stage ${idx + 1}`}
                      </h4>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3 mt-3 text-sm">
                      <div className="space-y-1.5">
                        {st.people && (
                          <div className="flex items-start gap-2">
                            <span className="text-muted-foreground font-medium min-w-[70px]">People:</span>
                            <span className="text-foreground">{st.people}</span>
                          </div>
                        )}
                        {st.technology && (
                          <div className="flex items-start gap-2">
                            <span className="text-muted-foreground font-medium min-w-[70px]">Tech:</span>
                            <span className="text-foreground">{st.technology}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground font-medium min-w-[70px]">Process:</span>
                          <span className="text-foreground font-semibold">{st.stageTime ?? 0}m</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground font-medium min-w-[70px]">Wait:</span>
                          <span className="text-foreground font-semibold">{st.waitTime ?? 0}m</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground font-medium min-w-[70px]">Occurs:</span>
                          <span className="text-foreground font-semibold">{st.occurrences ?? 1}</span>
                        </div>
                      </div>
                    </div>

                    {st.process && (
                      <div className="mt-3 pt-3 border-t border-border/30">
                        <div className="text-xs text-muted-foreground font-medium mb-1">Process Details:</div>
                        <div className="text-sm text-foreground/90">{st.process}</div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 text-sm font-medium">{error}</p>
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-border/50">
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{stages.length}</span> stages ready to be added
            </p>
            <div className="flex gap-3">
              <button
                className="px-6 py-2.5 border border-border rounded-lg hover:bg-muted transition-colors font-medium"
                onClick={onClose}
                disabled={saving}
              >
                Go Back
              </button>
              <button
                className="px-6 py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all font-semibold shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Saving Stages...
                  </span>
                ) : (
                  "Save All Stages"
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
