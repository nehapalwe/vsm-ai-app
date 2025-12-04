"use client";
 
import { useEffect, useState } from "react";
import { Stage } from "@/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/Card";
 
interface StageFormProps {
  appId: string;
  stateId: string;
  initialData?: Stage;
  previousStageTemplate?: Stage;
  isAutoCreated?: boolean;
  onSubmit: (data: Omit<Stage, "id">) => void;
  onCancel: () => void;
}
 
export function StageForm({ appId, stateId, initialData, previousStageTemplate, isAutoCreated, onSubmit, onCancel }: StageFormProps) {
  const [name, setName] = useState("");
  const [waitTime, setWaitTime] = useState("0");
  const [stageTime, setStageTime] = useState("0");
  const [people, setPeople] = useState("");
  const [process, setProcess] = useState("");
  const [technology, setTechnology] = useState("");
  const [observation, setObservation] = useState("");
  const [rejectPercent, setRejectPercent] = useState("0");
  const [occurrences, setOccurrences] = useState("1"); // NEW default
  
  // Track which fields have been clicked (for one-time clear behavior)
  const [clickedFields, setClickedFields] = useState<Set<string>>(new Set());
  // Track if data came from template (to enable one-time clear)
  const [isFromTemplate, setIsFromTemplate] = useState(false);

  useEffect(() => {
    if (initialData) {
      // Editing existing stage - use its data
      setName(initialData.name);
      setWaitTime(String(initialData.waitTime ?? 0));
      setStageTime(String(initialData.stageTime ?? 0));
      setPeople(initialData.people ?? "");
      setProcess(initialData.process ?? "");
      setTechnology(initialData.technology ?? "");
      setObservation(initialData.observation ?? "");
      setRejectPercent(String(initialData.rejectPercent ?? 0));
      setOccurrences(String(initialData.occurrences ?? 1));
      // Enable one-time clear if this is an auto-created stage
      setIsFromTemplate(isAutoCreated || false);
      setClickedFields(new Set());
    } else if (previousStageTemplate) {
      // Adding new stage - use template from previous state's stage
      setName(previousStageTemplate.name);
      setWaitTime(String(previousStageTemplate.waitTime ?? 0));
      setStageTime(String(previousStageTemplate.stageTime ?? 0));
      setPeople(previousStageTemplate.people ?? "");
      setProcess(previousStageTemplate.process ?? "");
      setTechnology(previousStageTemplate.technology ?? "");
      setObservation(previousStageTemplate.observation ?? "");
      setRejectPercent(String(previousStageTemplate.rejectPercent ?? 0));
      setOccurrences(String(previousStageTemplate.occurrences ?? 1));
      setIsFromTemplate(true);
      setClickedFields(new Set());
    } else {
      // Adding new stage with no template
      setName("");
      setWaitTime("0");
      setStageTime("0");
      setPeople("");
      setProcess("");
      setTechnology("");
      setObservation("");
      setRejectPercent("0");
      setOccurrences("1");
      setIsFromTemplate(false);
      setClickedFields(new Set());
    }
  }, [initialData, previousStageTemplate, isAutoCreated]);

  // Handle one-time clear behavior when clicking a field populated from template
  const handleFieldFocus = (fieldName: string, setValue: (val: string) => void) => {
    if (isFromTemplate && !clickedFields.has(fieldName)) {
      setValue("");
      setClickedFields(prev => new Set(prev).add(fieldName));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      id: "",
      appId,
      stateId,
      name: name.trim(),
      order: initialData?.order ?? 0,
      waitTime: Number(waitTime || 0),
      stageTime: Number(stageTime || 0),
      people: people.trim(),
      process: process.trim(),
      technology: technology.trim(),
      observation: observation.trim(),
      rejectPercent: Number(rejectPercent || 0),
      occurrences: Math.max(1, Number(occurrences || 1)), // ensure min 1
    });
  };
 
  return (
    <Card className="shadow-2xl border-border/50">
      <form onSubmit={handleSubmit}>
        <CardHeader className="pb-4 border-b border-border/50">
          <CardTitle className="text-2xl font-bold">
            {initialData ? "Edit Stage" : "Add New Stage"}
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            {initialData 
              ? "Update the stage details below and save your changes." 
              : "Fill in the details to create a new stage in your value stream."}
          </p>
        </CardHeader>
        <CardContent className="space-y-5 pt-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground flex items-center gap-2">
              Stage Name
              <span className="text-xs text-red-500">*</span>
            </label>
            <Input 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              onFocus={() => handleFieldFocus("name", setName)}
              required 
              placeholder="e.g., Development, Testing, Deployment" 
              className="h-11 text-base focus:ring-2 focus:ring-primary/20"
            />
          </div>
 
          <div className="bg-muted/30 p-4 rounded-lg border border-border/50">
            <h4 className="text-sm font-semibold mb-3 text-foreground">Time & Quality Metrics</h4>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Wait Time (min)</label>
                <Input 
                  type="number" 
                  min={0} 
                  value={waitTime} 
                  onChange={(e) => setWaitTime(e.target.value)} 
                  onFocus={() => handleFieldFocus("waitTime", setWaitTime)}
                  className="h-10 focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Process Time (min)</label>
                <Input 
                  type="number" 
                  min={0} 
                  value={stageTime} 
                  onChange={(e) => setStageTime(e.target.value)} 
                  onFocus={() => handleFieldFocus("stageTime", setStageTime)}
                  className="h-10 focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">% Reject</label>
                <Input 
                  type="number" 
                  min={0} 
                  max={100} 
                  value={rejectPercent} 
                  onChange={(e) => setRejectPercent(e.target.value)} 
                  onFocus={() => handleFieldFocus("rejectPercent", setRejectPercent)}
                  className="h-10 focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>
          </div>
 
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Occurrences / Repetition</label>
              <Input 
                type="number" 
                min={1} 
                value={occurrences} 
                onChange={(e) => setOccurrences(e.target.value)} 
                onFocus={() => handleFieldFocus("occurrences", setOccurrences)}
                className="h-10 focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">People</label>
              <Input 
                value={people} 
                onChange={(e) => setPeople(e.target.value)} 
                onFocus={() => handleFieldFocus("people", setPeople)}
                placeholder="e.g., Dev Team, QA, Product Owner" 
                className="h-10 focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>
 
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">Process</label>
            <Textarea 
              value={process} 
              onChange={(e) => setProcess(e.target.value)} 
              onFocus={() => handleFieldFocus("process", setProcess)}
              placeholder="Describe the process steps, workflows, or activities..." 
              className="min-h-[100px] focus:ring-2 focus:ring-primary/20 resize-none"
              rows={4}
            />
          </div>
 
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">Technology</label>
            <Input 
              value={technology} 
              onChange={(e) => setTechnology(e.target.value)} 
              onFocus={() => handleFieldFocus("technology", setTechnology)}
              placeholder="e.g., Jira, GitHub, Jenkins, Kubernetes, AWS" 
              className="h-10 focus:ring-2 focus:ring-primary/20"
            />
          </div>
 
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Observation</label>
            <Textarea 
              value={observation} 
              onChange={(e) => setObservation(e.target.value)} 
              onFocus={() => handleFieldFocus("observation", setObservation)}
              placeholder="Any observations, notes, or improvement ideas about this stage..." 
              className="min-h-[80px] focus:ring-2 focus:ring-primary/20 resize-none"
              rows={3}
            />
          </div>
        </CardContent>
        <CardFooter className="justify-end gap-3 pt-6 border-t border-border/50">
          <Button 
            type="button" 
            variant="outline" 
            onClick={onCancel}
            className="px-6"
          >
            Cancel
          </Button>
          <Button 
            type="submit"
            className="px-6 font-semibold shadow-md hover:shadow-lg transition-all"
          >
            {initialData ? "Save Changes" : "Add Stage"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
 