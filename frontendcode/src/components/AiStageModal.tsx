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
    <div className="fixed inset-0 z-50 flex items-center justify-center animate-in fade-in duration-200">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl mx-4 animate-in zoom-in-95 duration-200">
        <div className="bg-card rounded-xl shadow-2xl border border-border/50 p-6">
          <div className="mb-6">
            <h3 className="text-2xl font-bold mb-2 flex items-center gap-2">
              <span className="text-3xl">🤖</span>
              AI-Powered Stage Generation
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Let AI do the heavy lifting! Describe your project or workflow, and our intelligent system will automatically generate comprehensive stages with realistic timelines, suggested technologies, and team roles.
            </p>
          </div>

          <div className="space-y-5">
            <label className="block">
              <div className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                Project Description
                <span className="text-xs text-red-500">*</span>
              </div>
              <textarea
                rows={5}
                value={projectText}
                onChange={(e) => setProjectText(e.target.value)}
                className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none bg-background"
                placeholder="Example: We're building an e-commerce platform with a Spring Boot backend and React frontend. The project includes user authentication, product catalog, shopping cart, payment integration with Stripe, and order management. We need to map out stages from initial planning through development, testing, and production deployment."
              />
              <p className="text-xs text-muted-foreground mt-1.5 flex items-start gap-1.5">
                <span className="inline-block w-1 h-1 rounded-full bg-primary mt-1.5 flex-shrink-0"></span>
                <span>Be specific about technologies, team structure, and workflow to get more accurate suggestions.</span>
              </p>
            </label>

            <label className="block">
              <div className="text-sm font-semibold text-foreground mb-2">
                Number of Stages (Optional)
              </div>
              <input
                type="number"
                min={1}
                max={20}
                value={desiredCount as any}
                onChange={(e) =>
                  setDesiredCount(
                    e.target.value === "" ? "" : parseInt(e.target.value)
                  )
                }
                className="w-40 p-2.5 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all bg-background"
                placeholder="e.g., 5-8"
              />
              <p className="text-xs text-muted-foreground mt-1.5">Leave blank to let AI decide the optimal number</p>
            </label>
          </div>

          {error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 text-sm font-medium">{error}</p>
            </div>
          )}

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-border/50">
            <button
              className="px-6 py-2.5 border border-border rounded-lg hover:bg-muted transition-colors font-medium"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              className="px-6 py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all font-semibold shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleGenerate}
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Generating...
                </span>
              ) : (
                "Generate Preview"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
