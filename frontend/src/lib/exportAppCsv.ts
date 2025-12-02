// src/lib/exportAppCsv.ts
import { fetchStatesForApp, fetchStagesForApp, fetchApps } from "./api";

/** Convert array of objects to CSV string */
function toCsv(rows: Record<string, any>[], columns?: string[]) {
  if (!rows || rows.length === 0) {
    return "";
  }

  const cols =
    columns ?? Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
  const header = cols
    .map((c) => `"${String(c).replace(/"/g, '""')}"`)
    .join(",");
  const lines = rows.map((r) =>
    cols
      .map((c) => {
        const v = r[c];
        // convert null/undefined to empty string
        const cell = v === null || v === undefined ? "" : v;
        return `"${String(cell).replace(/"/g, '""')}"`;
      })
      .join(",")
  );
  return [header, ...lines].join("\r\n");
}

/** Trigger download of a blob */
function downloadBlob(
  content: string | Blob,
  filename: string,
  mime = "text/csv;charset=utf-8;"
) {
  const blob =
    content instanceof Blob ? content : new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

/**
 * Export an app to a single CSV file containing:
 * - Summary section
 * - States table
 * - Stages table
 *
 * This is intentionally a single CSV "report" (simple, safe). If you want separate CSV files per sheet
 * or zipped multiple CSVs, I can provide that as well.
 */
export async function exportAppToCsv(appId: string) {
  // Fetch data via existing API helpers
  const allApps = await fetchApps();
  const app = allApps.find((a) => a.id === appId);
  if (!app) throw new Error("App not found");

  const states = await fetchStatesForApp(appId);
  const stages = await fetchStagesForApp(appId);

  // Build Summary (human-readable table)
  const summaryRows: Array<[string, string | number | null]> = [
    ["App ID", app.id],
    ["Name", app.name],
    ["Description", app.description ?? ""],
    ["CreatedAt (ms)", app.createdAt ?? ""],
    ["States count", states.length],
    ["Stages count", stages.length],
  ];
  const summaryCsv = summaryRows
    .map(
      (r) =>
        `"${String(r[0]).replace(/"/g, '""')}","${String(r[1]).replace(
          /"/g,
          '""'
        )}"`
    )
    .join("\r\n");

  // States table
  const statesRows = states.map((s) => ({
    stateId: s.id,
    name: s.name ?? "",
    type: (s as any).type ?? "",
    order: (s as any).order ?? 0,
    appId: s.appId,
  }));
  const statesCsv = toCsv(statesRows);

  // Stages table
  const stagesRows = stages.map((st) => ({
    stageId: st.id,
    name: st.name ?? "",
    appId: st.appId ?? "",
    stateId: st.stateId ?? "",
    order: st.order ?? 0,
    waitTime: st.waitTime ?? 0,
    stageTime: st.stageTime ?? 0,
    people: st.people ?? "",
    process: st.process ?? "",
    technology: st.technology ?? "",
    observation: st.observation ?? "",
    rejectPercent: st.rejectPercent ?? 0,
    occurrences: st.occurrences ?? 1,
  }));
  const stagesCsv = toCsv(stagesRows);

  // Assemble single CSV file with clear separators
  const now = new Date();
  const ts = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(
    2,
    "0"
  )}${String(now.getDate()).padStart(2, "0")}-${String(now.getHours()).padStart(
    2,
    "0"
  )}${String(now.getMinutes()).padStart(2, "0")}`;
  const safeName = (app.name || "app")
    .replace(/[^a-z0-9_\-]/gi, "_")
    .toLowerCase();
  const filename = `app-${safeName}-${ts}.csv`;

  const parts = [
    `=== Summary ===`,
    summaryCsv,
    ``,
    `=== States ===`,
    statesCsv || "stateId,name,type,order,appId", // header if empty
    ``,
    `=== Stages ===`,
    stagesCsv ||
      "stageId,name,appId,stateId,order,waitTime,stageTime,people,process,technology,observation,rejectPercent,occurrences",
  ];
  const content = parts.join("\r\n");

  downloadBlob(content, filename, "text/csv;charset=utf-8;");
}
