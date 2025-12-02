"use client";
 
import { Stage } from "@/types";
import { Card, CardHeader, CardContent, CardFooter, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Clock, Users, Cpu, Trash2, Pencil, Workflow, Percent } from "lucide-react";
 
export interface VSMNodeProps {
  stage: Stage;
  onEdit: (stage: Stage) => void;
  onDelete: (id: string) => void;
  index?: number;
}
 
export function VSMNode({ stage, onEdit, onDelete, index }: VSMNodeProps) {
  const leadTime = stage.waitTime + stage.stageTime;
    const perOccurrenceLead = (stage.waitTime || 0) + (stage.stageTime || 0);
    const occurrences = stage.occurrences || 0;
    const total = perOccurrenceLead * occurrences;
    const efficiency = perOccurrenceLead > 0 ? ((stage.stageTime / perOccurrenceLead) * 100).toFixed(1) : "0.0";
 
  return (
    <div className="group">
      <Card className="w-[220px] relative overflow-hidden shadow-sm group-hover:shadow-md transition-shadow">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary/80 via-primary/60 to-indigo-400/60" />
        <CardHeader className="pb-1.5">
          <div className="flex items-start justify-between">
            <div className="relative pl-4">
              <span className="absolute left-0 top-1 inline-block w-2 h-2 rounded-full bg-primary-foreground/80" />
              <CardTitle className="text-base">{stage.name}</CardTitle>
              <p className="text-[11px] text-foreground mt-1">Occurrences: {stage.occurrences}</p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="text-[11px] text-foreground font-medium">#{(index ?? stage.order) + 1}</span>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button type="button" variant="outline" size="icon" className="h-7 w-7" onClick={() => onEdit(stage)}>
                  <Pencil className="w-3 h-3" />
                </Button>
                <Button type="button" variant="destructive" size="icon" className="h-7 w-7" onClick={() => onDelete(stage.id)}>
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </div>
          </div>
        </CardHeader>
 
        <CardContent className="space-y-1.5 text-sm pl-4">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Process Time
            </span>
            <span className="font-medium">{stage.stageTime}m</span>
          </div>

          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Wait Time
            </span>
            <span className="font-medium">{stage.waitTime}m</span>
          </div>

          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Percent className="w-3 h-3" />
              Reject
            </span>
            <span className="font-medium">{stage.rejectPercent}%</span>
          </div>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="w-3 h-3 flex-shrink-0" />
            <span className="truncate min-w-0">{stage.people || "—"}</span>
          </div>

          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <Workflow className="w-3 h-3 flex-shrink-0" />
            <span className="truncate min-w-0">{stage.process || "—"}</span>
          </div>

          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <Cpu className="w-3 h-3 flex-shrink-0" />
            <span className="truncate min-w-0">{stage.technology || "—"}</span>
          </div>
        </CardContent>
 
        <CardFooter className="pt-1 text-[11px] text-foreground flex items-center justify-between">
          <div className="text-xs font-medium">
            Total: {total}m
          </div>
          <div className="text-xs font-medium">
            Eff: {efficiency}%
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
 