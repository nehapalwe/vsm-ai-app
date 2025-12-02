// src/components/AiStageModal.tsx
import React, { useState } from "react";
import { generateStagesByAi, AiStageRequest, StageAI } from "@/lib/aiApi";

type Props = {
  open: boolean;
  onClose: () => void;
  onGenerated: (stages: StageAI[]) => void;
  appId?: string | null;
};

export default function AiStageModal({
  open,
  onClose,
  onGenerated,
  appId,
}: Props) {
  const [projectText, setProjectText] = useState("");
  const [desiredCount, setDesiredCount] = useState<number | "">("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleGenerate() {
    setError(null);
    if (!projectText || projectText.trim().length < 6) {
      setError("Please describe your project in 1–3 sentences.");
      return;
    }
    setLoading(true);
    try {
      const payload: AiStageRequest = {
        appId: appId ?? undefined,
        projectDescription: projectText.trim(),
        desiredStageCount:
          typeof desiredCount === "number" && desiredCount > 0
            ? desiredCount
            : undefined,
      };
      const stages = await generateStagesByAi(payload);
      onGenerated(stages);
      onClose();
    } catch (err: any) {
      console.error(err);
      setError(err?.message ?? "Failed to generate stages from AI.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-2xl mx-4">
        <div className="bg-card rounded-lg shadow-lg border p-4">
          <h3 className="text-lg font-semibold mb-2">Create stages by AI</h3>
          <p className="text-sm text-muted-foreground mb-3">
            Describe your project or the phase. AI will suggest stage names,
            wait/process times, suggested tech and other fields.
          </p>

          <label className="block mb-3">
            <div className="text-xs text-muted-foreground mb-1">
              Project description
            </div>
            <textarea
              rows={5}
              value={projectText}
              onChange={(e) => setProjectText(e.target.value)}
              className="w-full p-2 border rounded"
              placeholder="e.g. Build an e-commerce checkout flow using Spring Boot backend, React frontend; need stages for design, dev, QA, deploy..."
            />
          </label>

          <label className="block mb-3">
            <div className="text-xs text-muted-foreground mb-1">
              Desired number of stages (optional)
            </div>
            <input
              type="number"
              min={1}
              value={desiredCount as any}
              onChange={(e) =>
                setDesiredCount(
                  e.target.value === "" ? "" : parseInt(e.target.value)
                )
              }
              className="w-32 p-2 border rounded"
              placeholder="e.g. 5"
            />
          </label>

          {error && <div className="text-red-600 text-sm mb-2">{error}</div>}

          <div className="flex justify-end gap-2">
            <button
              className="btn btn-outline"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={handleGenerate}
              disabled={loading}
            >
              {loading ? "Generating..." : "Generate preview"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
