import { AppData, Stage, VSMState, StateType } from "@/types";
 
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";
 
function mapAppFromApi(apiApp: any): AppData {
  return {
    id: apiApp.id,
    name: apiApp.name,
    description: apiApp.description ?? "",
    createdAt: apiApp.createdAt ? new Date(apiApp.createdAt).getTime() : Date.now(),
  };
}
 
function mapStateFromApi(apiState: any, fallbackAppId?: string): VSMState {
  const appId =
    fallbackAppId ??
    apiState.appId ??
    apiState.app_id ??
    apiState.app?.id ??
    apiState.appId?.id ??
    "";
 
  return {
    id: apiState.id,
    appId,
    name: apiState.name ?? "",
    type: (apiState.type as StateType) ?? (apiState.stateType as StateType) ?? "FUTURE",
    order: apiState.stateOrder ?? apiState.order ?? 0,
  };
}
 
function mapStageFromApi(apiStage: any, fallbackAppId?: string): Stage {
  const appId =
    fallbackAppId ??
    apiStage.appId ??
    apiStage.app_id ??
    apiStage.app?.id ??
    apiStage.appId?.id ??
    "";
 
  const stateId = apiStage.stateId ?? apiStage.state_id ?? apiStage.state?.id ?? "";
 
  return {
    id: apiStage.id,
    appId,
    stateId,
    name: apiStage.name,
    order: apiStage.orderIndex ?? apiStage.order ?? 0,
    waitTime: apiStage.waitTime ?? 0,
    stageTime: apiStage.stageTime ?? 0,
    people: apiStage.people ?? "",
    process: apiStage.process ?? "",
    technology: apiStage.technology ?? "",
    observation: apiStage.observation ?? "",
    rejectPercent: apiStage.rejectPercent ?? apiStage.reject_percent ?? 0,
    occurrences: apiStage.occurrences ?? apiStage.occurrences ?? 1, // default 1
  };
}
 
async function handleResponse(res: Response) {
  if (!res.ok) {
    let message = "Request failed";
    try {
      const data = await res.json();
      if (data && typeof data === "object" && "message" in data) {
        message = (data as any).message;
      }
    } catch {
      // ignore
    }
    throw new Error(message);
  }
  if (res.status === 204) return null;
  return res.json();
}
 
/* ------------ Apps ------------ */
 
export async function fetchApps(): Promise<AppData[]> {
  const res = await fetch(`${API_BASE_URL}/api/apps`, { cache: "no-store" });
  const data = await handleResponse(res);
  if (!Array.isArray(data)) return [];
  return data.map(mapAppFromApi);
}
 
export async function createAppApi(input: { name: string; description: string }): Promise<AppData> {
  const res = await fetch(`${API_BASE_URL}/api/apps`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await handleResponse(res);
  return mapAppFromApi(data);
}
 
export async function deleteAppApi(id: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/apps/${encodeURIComponent(id)}`, { method: "DELETE" });
  if (res.status === 404) return;
  await handleResponse(res);
}
 
export async function updateAppApi(id: string, updates: Partial<Pick<AppData, "name" | "description">>): Promise<AppData> {
  const res = await fetch(`${API_BASE_URL}/api/apps/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });
  const data = await handleResponse(res);
  return mapAppFromApi(data);
}
 
/* ------------ States ------------ */
 
export async function fetchStatesForApp(appId: string): Promise<VSMState[]> {
  const res = await fetch(`${API_BASE_URL}/api/apps/${encodeURIComponent(appId)}/states`, { cache: "no-store" });
  const data = await handleResponse(res);
  if (!Array.isArray(data)) return [];
  return data.map((s: any) => mapStateFromApi(s, appId));
}
 
export async function createStateApi(input: { appId: string; type: StateType; name?: string }): Promise<VSMState> {
  const payload = { name: input.name ?? null };
  const res = await fetch(`${API_BASE_URL}/api/apps/${encodeURIComponent(input.appId)}/states`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await handleResponse(res);
  return mapStateFromApi(data, input.appId);
}
 
export async function deleteStateApi(appId: string, stateId: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/apps/${encodeURIComponent(appId)}/states/${encodeURIComponent(stateId)}`, {
    method: "DELETE",
  });
  if (res.status === 404) return;
  await handleResponse(res);
}
 
/* ------------ Stages ------------ */
 
export async function fetchStagesForApp(appId: string): Promise<Stage[]> {
  const res = await fetch(`${API_BASE_URL}/api/apps/${encodeURIComponent(appId)}/stages`, { cache: "no-store" });
  const data = await handleResponse(res);
  if (!Array.isArray(data)) return [];
  return data.map((s: any) => mapStageFromApi(s, appId));
}
 
export async function createStageApi(input: Omit<Stage, "id">): Promise<Stage> {
  const payload: any = {
    appId: input.appId,
    stateId: input.stateId,
    name: input.name,
    orderIndex: input.order,
    waitTime: input.waitTime,
    stageTime: input.stageTime,
    people: input.people,
    process: input.process,
    technology: input.technology,
    observation: input.observation ?? null,
    rejectPercent: input.rejectPercent ?? 0,
    occurrences: input.occurrences ?? 1,
  };
 
  const res = await fetch(`${API_BASE_URL}/api/stages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await handleResponse(res);
  return mapStageFromApi(data, input.appId);
}
 
export async function updateStageApi(id: string, updates: Partial<Stage>, fallbackAppId?: string): Promise<Stage> {
  const payload: Record<string, unknown> = {};
  if (updates.name !== undefined) payload.name = updates.name;
  if (updates.order !== undefined) payload.orderIndex = updates.order;
  if (updates.waitTime !== undefined) payload.waitTime = updates.waitTime;
  if (updates.stageTime !== undefined) payload.stageTime = updates.stageTime;
  if (updates.people !== undefined) payload.people = updates.people;
  if (updates.process !== undefined) payload.process = updates.process;
  if (updates.technology !== undefined) payload.technology = updates.technology;
  if (updates.observation !== undefined) payload.observation = updates.observation;
  if (updates.rejectPercent !== undefined) payload.rejectPercent = updates.rejectPercent;
  if (updates.occurrences !== undefined) payload.occurrences = updates.occurrences;
 
  const res = await fetch(`${API_BASE_URL}/api/stages/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await handleResponse(res);
  return mapStageFromApi(data, fallbackAppId);
}
 
export async function deleteStageApi(id: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/stages/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  if (res.status === 404) return;
  await handleResponse(res);
}
 