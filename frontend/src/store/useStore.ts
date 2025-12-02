import { create } from "zustand";
import { persist } from "zustand/middleware";
import { VSMStore, StateType } from "@/types";
import {
  fetchApps,
  createAppApi,
  deleteAppApi,
  updateAppApi,
  fetchStatesForApp,
  createStateApi,
  deleteStateApi,
  fetchStagesForApp,
  createStageApi,
  updateStageApi,
  deleteStageApi,
} from "@/lib/api";
 
export const useStore = create<VSMStore>()(
  persist(
    (set, get) => ({
      apps: [],
      states: [],
      stages: [],
      loading: false,
      error: null,
 
      setLoading: (loading) => set({ loading }),
      setError: (error) => set({ error }),
 
      async loadApps() {
        if (get().apps.length > 0) return;
        set({ loading: true, error: null });
        try {
          const apps = await fetchApps();
          set({ apps });
        } catch (err: any) {
          set({ error: err?.message ?? "Failed to load apps from the backend." });
        } finally {
          set({ loading: false });
        }
      },
 
      async loadStatesForApp(appId) {
        set({ loading: true, error: null });
        try {
          const states = await fetchStatesForApp(appId);
          set((state) => {
            const others = state.states.filter((s) => s.appId !== appId);
            return { states: [...others, ...states] };
          });
        } catch (err: any) {
          set({ error: err?.message ?? "Failed to load states for this app." });
        } finally {
          set({ loading: false });
        }
      },
 
      async loadStagesForApp(appId) {
        set({ loading: true, error: null });
        try {
          const stages = await fetchStagesForApp(appId);
          set((state) => {
            const otherStages = state.stages.filter((s) => s.appId !== appId);
            return { stages: [...otherStages, ...stages] };
          });
        } catch (err: any) {
          set({ error: err?.message ?? "Failed to load stages for this app." });
        } finally {
          set({ loading: false });
        }
      },
 
      getStagesByApp(appId) {
        return get().stages.filter((s) => s.appId === appId).sort((a, b) => a.order - b.order);
      },
 
      async addApp(appInput) {
        set({ error: null });
        try {
          const newApp = await createAppApi(appInput);
          set((state) => ({ apps: [...state.apps, newApp] }));
          return newApp;
        } catch (err: any) {
          set({ error: err?.message ?? "Failed to create app on backend." });
        }
      },
 
      async deleteApp(id) {
        set({ error: null });
        try {
          await deleteAppApi(id);
          set((state) => ({
            apps: state.apps.filter((a) => a.id !== id),
            states: state.states.filter((s) => s.appId !== id),
            stages: state.stages.filter((st) => st.appId !== id),
          }));
        } catch (err: any) {
          set({ error: err?.message ?? "Failed to delete app on backend." });
        }
      },
 
      async updateApp(id, updates) {
        set({ error: null });
        try {
          const updated = await updateAppApi(id, updates);
          set((state) => ({ apps: state.apps.map((a) => (a.id === id ? updated : a)) }));
          return updated;
        } catch (err: any) {
          set({ error: err?.message ?? "Failed to update app on backend." });
        }
      },
 
      async addState(appId, type: StateType, name) {
        set({ error: null });
        try {
          const newState = await createStateApi({ appId, type, name });
          set((state) => ({ states: [...state.states, newState] }));
          return newState;
        } catch (err: any) {
          set({ error: err?.message ?? "Failed to create state on backend." });
        }
      },
 
      async addStage(stageInput) {
        set({ error: null });
 
        const existing = get().stages.filter((s) => s.appId === stageInput.appId && s.stateId === stageInput.stateId);
        const nextOrder = existing.length === 0 ? 0 : Math.max(...existing.map((s) => s.order)) + 1;
 
        const inputWithOrder = { ...stageInput, order: nextOrder };
 
        try {
          const newStage = await createStageApi(inputWithOrder);
          set((state) => ({ stages: [...state.stages, newStage] }));
          return newStage;
        } catch (err: any) {
          set({ error: err?.message ?? "Failed to create stage on backend." });
        }
      },
 
      async updateStage(id, updates) {
        set({ error: null });
        try {
          const current = get().stages.find((s) => s.id === id);
          const appId = current?.appId;
 
          const updated = await updateStageApi(id, updates, appId);
 
          set((state) => ({
            stages: state.stages.map((s) =>
              s.id === id
                ? {
                    ...updated,
                    appId: appId ?? updated.appId,
                    stateId: current?.stateId ?? updated.stateId,
                    order: updated.order ?? s.order,
                    rejectPercent: updated.rejectPercent ?? s.rejectPercent,
                    occurrences: updated.occurrences ?? s.occurrences,
                  }
                : s
            ),
          }));
          return updated;
        } catch (err: any) {
          set({ error: err?.message ?? "Failed to update stage on backend." });
        }
      },
 
      async deleteStage(id) {
        set({ error: null });
        try {
          await deleteStageApi(id);
          set((state) => ({ stages: state.stages.filter((s) => s.id !== id) }));
        } catch (err: any) {
          set({ error: err?.message ?? "Failed to delete stage on backend." });
        }
      },
 
      reorderStages(appId, startIndex, endIndex) {
        set((state) => {
          const appStages = state.stages.filter((s) => s.appId === appId).sort((a, b) => a.order - b.order);
 
          const [moved] = appStages.splice(startIndex, 1);
          appStages.splice(endIndex, 0, moved);
 
          const updatedAppStages = appStages.map((s, index) => ({ ...s, order: index }));
 
          const otherStages = state.stages.filter((s) => s.appId !== appId);
          return { stages: [...otherStages, ...updatedAppStages] };
        });
      },
    }),
    { name: "vsm-storage" }
  )
);
 