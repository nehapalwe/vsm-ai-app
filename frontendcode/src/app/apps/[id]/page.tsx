"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Layout from "@/components/Layout";
import { useStore } from "@/store/useStore";
import { VSMNode } from "@/components/VSMNode";
import { VSMConnector } from "@/components/VSMConnector";
import { Stage, VSMState } from "@/types";
import { ArrowLeft, Plus, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Dialog, DialogContent } from "@/components/ui/Dialog";
import { StageForm } from "@/components/StageForm";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { deleteStateApi } from "@/lib/api";

// NEW imports for AI (if already present)
import AiStageModal from "@/components/AiStageModal";
import StagePreviewModal from "@/components/StagePreviewModal";
import { StageAI } from "@/lib/aiApi";

// dnd-kit imports
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  closestCenter,
} from "@dnd-kit/core";
import {
  SortableContext,
  horizontalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

/**
 * Small wrapper which makes VSMNode sortable via dnd-kit while preserving existing handlers.
 * We use stage.id as the stable sortable id (required).
 */
function SortableStageWrapper(props: {
  stage: Stage;
  index: number;
  onEdit: (s: Stage) => void;
  onDelete: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({
      id: props.stage.id,
    });

  const style: React.CSSProperties = {
    transform: transform ? CSS.Transform.toString(transform) : undefined,
    transition,
    display: "inline-flex",
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <VSMNode
        stage={props.stage}
        index={props.index}
        onEdit={props.onEdit}
        onDelete={props.onDelete}
      />
    </div>
  );
}

export default function AppDetailPage() {
  const params = useParams();
  const rawId = (params as { id?: string | string[] }).id;
  const id =
    typeof rawId === "string" ? rawId : Array.isArray(rawId) ? rawId[0] : "";

  // store selectors/actions (unchanged)
  const apps = useStore((state) => state.apps);
  const allStates = useStore((state) => state.states);
  const allStages = useStore((state) => state.stages);
  const loadApps = useStore((state) => state.loadApps);
  const loadStatesForApp = useStore((state) => state.loadStatesForApp);
  const loadStagesForApp = useStore((state) => state.loadStagesForApp);
  const addState = useStore((state) => state.addState);
  const addStage = useStore((state) => state.addStage);
  const updateStage = useStore((state) => state.updateStage);
  const deleteStage = useStore((state) => state.deleteStage);
  const updateApp = useStore((state) => state.updateApp);
  const loading = useStore((state) => state.loading);
  const error = useStore((state) => state.error);

  // AI flow state (unchanged)
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [aiStages, setAiStages] = useState<StageAI[]>([]);

  // app UI state (unchanged)
  const [isEditingStage, setIsEditingStage] = useState(false);
  const [editingStage, setEditingStage] = useState<Stage | null>(null);
  const [editingStateId, setEditingStateId] = useState<string>("");
  const [previousStageTemplate, setPreviousStageTemplate] =
    useState<Stage | null>(null);
  const [autoCreatedStageIds, setAutoCreatedStageIds] = useState<Set<string>>(
    new Set()
  );
  const [showAddStateModal, setShowAddStateModal] = useState(false);
  const [newStateName, setNewStateName] = useState("");

  const app = apps.find((a) => a.id === id) ?? null;
  const [appName, setAppName] = useState(app?.name ?? "");
  const [appDesc, setAppDesc] = useState(app?.description ?? "");
  const [appEditing, setAppEditing] = useState(false);

  useEffect(() => {
    if (!id) return;
    if (apps.length === 0) loadApps().catch(() => {});
    loadStatesForApp(id).catch(() => {});
    loadStagesForApp(id).catch(() => {});
  }, [id, apps.length, loadApps, loadStatesForApp, loadStagesForApp]);

  useEffect(() => {
    if (!app) return;
    setAppName(app.name);
    setAppDesc(app.description);
  }, [app?.id, app?.name, app?.description]);

  if (!id) {
    return (
      <Layout>
        <p className="text-red-500">Invalid app id in URL.</p>
      </Layout>
    );
  }

  const statesForApp = useMemo(
    () =>
      allStates.filter((s) => s.appId === id).sort((a, b) => a.order - b.order),
    [allStates, id]
  );

  const stagesForState = (stateId: string) =>
    allStages
      .filter((s) => s.stateId === stateId)
      .sort((a, b) => a.order - b.order);

  const handleAddState = () => {
    setNewStateName("");
    setShowAddStateModal(true);
  };
  const handleAddStateCancel = () => {
    setShowAddStateModal(false);
    setNewStateName("");
  };

  const handleAddStateSave = async () => {
    const name =
      newStateName && newStateName.trim().length
        ? newStateName.trim()
        : undefined;
    const newState = await addState(id, "FUTURE", name);

    if (newState && statesForApp.length > 0) {
      const previousState = statesForApp[statesForApp.length - 1];
      const previousStages = stagesForState(previousState.id);

      const newStageIds: string[] = [];
      for (const prevStage of previousStages) {
        const createdStage = await addStage({
          id: "",
          appId: id,
          stateId: newState.id,
          name: prevStage.name,
          order: prevStage.order,
          waitTime: prevStage.waitTime,
          stageTime: prevStage.stageTime,
          people: prevStage.people ?? "",
          process: prevStage.process ?? "",
          technology: prevStage.technology ?? "",
          observation: prevStage.observation ?? "",
          rejectPercent: prevStage.rejectPercent,
          occurrences: prevStage.occurrences ?? 1,
        });
        if (createdStage?.id) newStageIds.push(createdStage.id);
      }
      setAutoCreatedStageIds((prev) => new Set([...prev, ...newStageIds]));
    }

    setShowAddStateModal(false);
    setNewStateName("");
  };

  const openAddStageForState = (state: VSMState) => {
    setEditingStage(null);
    setEditingStateId(state.id);
    setPreviousStageTemplate(null);
    setIsEditingStage(true);
  };

  const handleEditStage = (stage: Stage) => {
    setEditingStage(stage);
    setEditingStateId(stage.stateId);
    setPreviousStageTemplate(null);
    setIsEditingStage(true);
  };

  const handleDeleteStage = async (stageId: string) => {
    await deleteStage(stageId);
  };

  const handleSaveStage = async (data: Omit<Stage, "id">) => {
    if (!editingStateId) return;
    if (editingStage?.id) {
      await updateStage(editingStage.id, { ...data, stateId: editingStateId });
      if (autoCreatedStageIds.has(editingStage.id)) {
        setAutoCreatedStageIds((prev) => {
          const newSet = new Set(prev);
          newSet.delete(editingStage.id);
          return newSet;
        });
      }
    } else {
      await addStage({ ...data, appId: id, stateId: editingStateId });
    }
    setIsEditingStage(false);
    setEditingStage(null);
    setEditingStateId("");
    setPreviousStageTemplate(null);
  };

  const handleSaveApp = async () => {
    if (!app) return;
    await updateApp(app.id, {
      name: appName.trim(),
      description: appDesc.trim(),
    });
    setAppEditing(false);
  };

  const handleDeleteState = async (state: VSMState) => {
    await deleteStateApi(id, state.id);
    useStore.setState((prev) => ({
      states: prev.states.filter((s) => s.id !== state.id),
      stages: prev.stages.filter((st) => st.stateId !== state.id),
    }));
  };

  // ---------- AI flow handlers (unchanged) ----------
  function openAiModal() {
    setAiModalOpen(true);
  }
  function onAiGenerated(stages: StageAI[]) {
    setAiStages(stages);
    setPreviewOpen(true);
  }
  async function onConfirmSaveAiStages() {
    const name =
      newStateName && newStateName.trim().length
        ? newStateName.trim()
        : undefined;
    const createdState = await addState(id, "FUTURE", name);
    if (!createdState)
      throw new Error("Failed to create state to save AI stages.");

    const createdStageIds: string[] = [];
    for (let i = 0; i < aiStages.length; i++) {
      const s = aiStages[i];
      const created = await addStage({
        id: "",
        appId: id,
        stateId: createdState.id,
        name: s.name ?? `Stage ${i + 1}`,
        order: s.orderIndex ?? i + 1,
        waitTime: s.waitTime ?? 0,
        stageTime: s.stageTime ?? 0,
        people: s.people ?? "",
        process: s.process ?? "",
        technology: s.technology ?? "",
        observation: s.observation ?? "",
        rejectPercent: s.rejectPercent ?? 0,
        occurrences: s.occurrences ?? 1,
      });
      if (created?.id) createdStageIds.push(created.id);
    }

    if (createdStageIds.length > 0)
      setAutoCreatedStageIds((prev) => new Set([...prev, ...createdStageIds]));

    setPreviewOpen(false);
    setAiModalOpen(false);
    setShowAddStateModal(false);
    setAiStages([]);
    setNewStateName("");
  }
  // ---------- end AI ----------

  // ------------- DnD setup (frontend-only persistence) -------------
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );
  // dragLists: local UI ordering for each state (array of stage ids)
  const [dragLists, setDragLists] = useState<Record<string, string[]>>({});

  // initialize dragLists whenever states or stages change
  useEffect(() => {
    const lists: Record<string, string[]> = {};
    for (const s of statesForApp)
      lists[s.id] = stagesForState(s.id).map((st) => st.id);
    setDragLists(lists);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allStates, allStages, id]);

  // handle drag end
  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    let fromStateId: string | null = null;
    let toStateId: string | null = null;

    for (const s of statesForApp) {
      const list = dragLists[s.id] ?? [];
      if (list.includes(active.id as string)) fromStateId = s.id;
      if (list.includes(over.id as string)) toStateId = s.id;
    }

    // same-state reorder
    if (fromStateId && fromStateId === toStateId) {
      const list = Array.from(dragLists[fromStateId]);
      const oldIndex = list.indexOf(active.id as string);
      const newIndex = list.indexOf(over.id as string);
      const newList = arrayMove(list, oldIndex, newIndex);
      setDragLists((prev) => ({ ...prev, [fromStateId!]: newList }));

      try {
        // persist each changed stage order (calls your existing updateStage)
        for (let i = 0; i < newList.length; i++) {
          const stageId = newList[i];
          const st = allStages.find((x) => x.id === stageId);
          if (!st) continue;
          const newOrder = i + 1;
          if (st.order !== newOrder) {
            // updateStage from your store - keeps your existing API contract
            await updateStage(stageId, { order: newOrder } as Partial<Stage>);
          }
        }
      } catch (err) {
        console.error("Failed to persist reorder", err);
      }
    }
    // cross-state move
    else if (fromStateId && toStateId && fromStateId !== toStateId) {
      const fromList = Array.from(dragLists[fromStateId]);
      const toList = Array.from(dragLists[toStateId]);
      const fromIndex = fromList.indexOf(active.id as string);
      const toIndex = Math.max(0, toList.indexOf(over.id as string));
      fromList.splice(fromIndex, 1);
      toList.splice(toIndex, 0, active.id as string);

      setDragLists((prev) => ({
        ...prev,
        [fromStateId!]: fromList,
        [toStateId!]: toList,
      }));

      try {
        const movedStage = allStages.find(
          (x) => x.id === (active.id as string)
        );
        if (movedStage) {
          // update stateId and new order for moved stage
          await updateStage(movedStage.id, {
            stateId: toStateId,
            order: toIndex + 1,
          } as Partial<Stage>);
        }
        // update orders in source list
        for (let i = 0; i < fromList.length; i++) {
          const sid = fromList[i];
          const sObj = allStages.find((x) => x.id === sid);
          if (sObj && sObj.order !== i + 1) {
            await updateStage(sObj.id, { order: i + 1 } as Partial<Stage>);
          }
        }
        // update orders in target list
        for (let i = 0; i < toList.length; i++) {
          const sid = toList[i];
          const sObj = allStages.find((x) => x.id === sid);
          if (sObj && sObj.id !== movedStage?.id && sObj.order !== i + 1) {
            await updateStage(sObj.id, { order: i + 1 } as Partial<Stage>);
          }
        }
      } catch (err) {
        console.error("Failed to persist cross-state move", err);
      }
    }
  }
  // ------------- end DnD -------------

  return (
    <Layout>
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-start space-x-4">
          <Link href="/">
            <Button variant="outline" size="default" className="shadow-sm hover:shadow-md transition-all">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>

          <div className="group space-y-2">
            <div className="flex items-center gap-3">
              {appEditing ? (
                <Input
                  value={appName}
                  onChange={(e) => setAppName(e.target.value)}
                  onBlur={handleSaveApp}
                  className="h-10 max-w-md text-lg font-semibold"
                  autoFocus
                />
              ) : (
                <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                  {appName || "Untitled app"}
                </h1>
              )}
              <button
                type="button"
                onClick={() => setAppEditing(true)}
                className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-primary transition-all p-1.5 hover:bg-muted rounded-lg"
                aria-label="Edit app name"
              >
                <Pencil className="w-4 h-4" />
              </button>
            </div>

            <div>
              {appEditing ? (
                <Textarea
                  value={appDesc}
                  onChange={(e) => setAppDesc(e.target.value)}
                  onBlur={handleSaveApp}
                  className="max-w-md text-sm"
                  rows={2}
                />
              ) : (
                <p className="text-sm text-muted-foreground max-w-2xl">
                  {appDesc || "No description provided"}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Single Add State button */}
      <div className="flex items-center gap-3 mb-6">
        <Button 
          size="default" 
          onClick={handleAddState}
          className="shadow-md hover:shadow-lg transition-all duration-200 font-semibold"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add New State
        </Button>
      </div>

      {loading && (
        <p className="text-sm text-muted-foreground mb-4">
          Loading data from the backend...
        </p>
      )}
      {error && <p className="text-sm text-red-500 mb-4">{error}</p>}

      {statesForApp.length === 0 && !loading ? (
        <div className="border-2 border-dashed rounded-xl p-12 text-center bg-muted/20">
          <p className="text-muted-foreground text-base mb-4">
            No states defined yet. Click &quot;Add New State&quot; above to start mapping your value stream.
          </p>
          <Button 
            onClick={handleAddState}
            size="lg"
            className="shadow-md hover:shadow-lg transition-all"
          >
            <Plus className="w-5 h-5 mr-2" />
            Create First State
          </Button>
        </div>
      ) : (
        <div className="space-y-8">
          {statesForApp.map((state, stateIndex) => {
            const stages = stagesForState(state.id);
            const totals = stages.reduce(
              (acc, s) => {
                const occ = s.occurrences || 0;
                acc.wait += (s.waitTime || 0) * occ;
                acc.work += (s.stageTime || 0) * occ;
                return acc;
              },
              { wait: 0, work: 0 }
            );
            const lead = totals.wait + totals.work;

            return (
              <div
                key={state.id}
                className="border-2 border-border/50 rounded-2xl p-5 bg-gradient-to-br from-card to-muted/20 shadow-sm hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <div className="text-base font-bold text-foreground flex items-center gap-2">
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-primary/10 text-primary text-sm font-bold">
                        {stateIndex + 1}
                      </span>
                      {state.name ? (
                        <span>{state.name}</span>
                      ) : (
                        <span className="text-muted-foreground">State {stateIndex + 1}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-sm text-right bg-muted/50 px-4 py-2 rounded-lg border border-border/50">
                      <div className="font-semibold text-base text-foreground">
                        Lead: <span className="text-primary">{lead}m</span>
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        Wait: {totals.wait}m · Process: {totals.work}m
                      </div>
                    </div>

                    <Button
                      size="icon"
                      variant="outline"
                      className="h-9 w-9 shadow-sm hover:shadow-md transition-all"
                      onClick={() => openAddStageForState(state)}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>

                    <Button
                      size="icon"
                      variant="destructive"
                      className="h-9 w-9 shadow-sm hover:shadow-md transition-all"
                      onClick={() => handleDeleteState(state)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {stages.length === 0 ? (
                  <div className="border-2 border-dashed rounded-lg p-8 text-center bg-muted/20">
                    <p className="text-sm text-muted-foreground mb-3">
                      No stages in this state yet. Add your first stage to begin.
                    </p>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openAddStageForState(state)}
                      className="shadow-sm hover:shadow-md transition-all"
                    >
                      <Plus className="w-4 h-4 mr-1.5" />
                      Add Stage
                    </Button>
                  </div>
                ) : (
                  <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                  >
                    <SortableContext
                      items={dragLists[state.id] ?? stages.map((s) => s.id)}
                      strategy={horizontalListSortingStrategy}
                    >
                      <div
                        className="flex items-stretch space-x-4 overflow-x-auto pb-3 pt-1 px-1"
                        style={{ alignItems: "center" }}
                      >
                        {(dragLists[state.id] ?? stages.map((s) => s.id)).map(
                          (stageId, idx) => {
                            const stageObj = allStages.find(
                              (st) => st.id === stageId
                            );
                            if (!stageObj) return null;
                            return (
                              <div key={stageId} className="flex items-center">
                                {idx > 0 && (
                                  <VSMConnector
                                    waitTime={
                                      allStages.find(
                                        (s) =>
                                          s.id ===
                                          (dragLists[state.id] ??
                                            stages.map((s) => s.id))[idx - 1]
                                      )?.waitTime ?? 0
                                    }
                                  />
                                )}
                                <SortableStageWrapper
                                  stage={stageObj}
                                  index={idx}
                                  onEdit={handleEditStage}
                                  onDelete={handleDeleteStage}
                                />
                              </div>
                            );
                          }
                        )}
                      </div>
                    </SortableContext>
                  </DndContext>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Centered Add State modal (quick name entry) */}
      {showAddStateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center animate-in fade-in duration-200">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={handleAddStateCancel}
          />
          <div className="relative w-full max-w-lg mx-4 animate-in zoom-in-95 duration-200">
            <div className="bg-card rounded-xl shadow-2xl border border-border/50 p-6">
              <div className="mb-6">
                <h3 className="text-2xl font-bold mb-2">Create New State</h3>
                <p className="text-sm text-muted-foreground">
                  Give your state a meaningful name to organize your value stream map.
                </p>
              </div>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">State Name</label>
                  <Input
                    value={newStateName}
                    onChange={(e) => setNewStateName(e.target.value)}
                    placeholder="e.g., Current State, Future State, Ideal State"
                    className="h-11 text-base"
                    autoFocus
                  />
                </div>

                <div className="pt-2 border-t border-border/50">
                  <p className="text-xs text-muted-foreground mb-3 flex items-center gap-1.5">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary"></span>
                    Want to speed things up? Use AI to generate stages automatically.
                  </p>
                  <Button 
                    size="default" 
                    variant="outline" 
                    onClick={openAiModal}
                    className="w-full border-dashed hover:border-solid transition-all"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Create Stages with AI
                  </Button>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <Button 
                  variant="outline" 
                  onClick={handleAddStateCancel}
                  className="px-6"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleAddStateSave}
                  className="px-6 font-semibold shadow-md hover:shadow-lg transition-all"
                >
                  Create State
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI components */}
      <AiStageModal
        open={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        onGenerated={onAiGenerated}
        appId={id}
      />

      <StagePreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        stages={aiStages}
        onConfirmSave={onConfirmSaveAiStages}
      />

      <Dialog open={isEditingStage} onOpenChange={setIsEditingStage}>
        <DialogContent className="sm:max-w-[650px] p-0 border-0 bg-transparent shadow-none max-h-[90vh] overflow-y-auto">
          {editingStateId && (
            <StageForm
              appId={id}
              stateId={editingStateId}
              initialData={editingStage || undefined}
              previousStageTemplate={previousStageTemplate || undefined}
              isAutoCreated={
                editingStage ? autoCreatedStageIds.has(editingStage.id) : false
              }
              onSubmit={handleSaveStage}
              onCancel={() => {
                setIsEditingStage(false);
                setEditingStage(null);
                setEditingStateId("");
                setPreviousStageTemplate(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
