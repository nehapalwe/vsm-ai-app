// src/lib/aiApi.ts
export type StageAI = {
  id?: string;
  name?: string;
  orderIndex?: number;
  waitTime?: number;
  stageTime?: number;
  people?: string;
  process?: string;
  technology?: string;
  observation?: string;
  rejectPercent?: number;
  occurrences?: number;
};

export type AiStageRequest = {
  appId?: string;
  projectDescription: string;
  desiredStageCount?: number;
};

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

/**
 * Call backend AI endpoint to generate stages.
 * Expects backend route: POST /api/ai/generate-stages
 */
export async function generateStagesByAi(
  payload: AiStageRequest
): Promise<StageAI[]> {
  const res = await fetch(`${API_BASE_URL}/api/ai/generate-stages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    let err = `AI generation failed (${res.status})`;
    try {
      const tx = await res.text();
      if (tx) err += `: ${tx}`;
    } catch {}
    throw new Error(err);
  }

  const data = await res.json();
  if (!Array.isArray(data))
    throw new Error("AI returned unexpected response (not an array).");
  return data as StageAI[];
}
