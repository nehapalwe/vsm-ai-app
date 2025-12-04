export interface AppData {
  id: string;
  name: string;
  description: string;
  createdAt: number; // JS timestamp
}
 
export type StateType = "CURRENT" | "FUTURE";
 
export interface VSMState {
  id: string;
  appId: string;
  name: string;
  type: StateType;
  order: number;
}
 
export interface Stage {
  id: string;
  appId: string;
  stateId: string;
  name: string;
  order: number;
  waitTime: number;
  stageTime: number;
  people: string;
  process: string;
  technology: string;
  observation?: string;
  rejectPercent: number;
  occurrences: number; // <-- NEW
}
 
export interface VSMStore {
  apps: AppData[];
  states: VSMState[];
  stages: Stage[];
 
  loading: boolean;
  error: string | null;
 
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
 
  loadApps: () => Promise<void>;
  loadStatesForApp: (appId: string) => Promise<void>;
  loadStagesForApp: (appId: string) => Promise<void>;
 
  addApp: (app: Omit<AppData, "id" | "createdAt">) => Promise<AppData | void>;
  deleteApp: (id: string) => Promise<void>;
  updateApp: (
    id: string,
    updates: Partial<Pick<AppData, "name" | "description">>
  ) => Promise<AppData | void>;
 
  addState: (appId: string, type: StateType, name?: string) => Promise<VSMState | void>;
 
  addStage: (stage: Omit<Stage, "id">) => Promise<Stage | void>;
  updateStage: (id: string, stage: Partial<Stage>) => Promise<Stage | void>;
  deleteStage: (id: string) => Promise<void>;
 
  getStagesByApp: (appId: string) => Stage[];
  reorderStages: (appId: string, startIndex: number, endIndex: number) => void;
}
 