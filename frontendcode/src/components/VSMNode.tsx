"use client";
 
import { Stage } from "@/types";
import { Card, CardHeader, CardContent, CardFooter, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Tooltip } from "@/components/ui/Tooltip";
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
      <Card className="w-[220px] relative overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 border-border/50 bg-gradient-to-br from-card to-card/80">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-primary/80 to-indigo-500" />
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <div className="relative pl-4 flex-1">
              <span className="absolute left-0 top-1.5 inline-block w-2 h-2 rounded-full bg-primary shadow-sm shadow-primary/50" />
              <CardTitle className="text-base font-semibold">{stage.name}</CardTitle>
              <p className="text-[11px] text-muted-foreground mt-1 font-medium">Occurrences: {stage.occurrences}</p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="text-[11px] text-muted-foreground font-semibold bg-muted/50 px-2 py-0.5 rounded-full">#{(index ?? stage.order) + 1}</span>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button type="button" variant="outline" size="icon" className="h-7 w-7 shadow-sm hover:shadow-md transition-all" onClick={() => onEdit(stage)}>
                  <Pencil className="w-3 h-3" />
                </Button>
                <Button type="button" variant="destructive" size="icon" className="h-7 w-7 shadow-sm hover:shadow-md transition-all" onClick={() => onDelete(stage.id)}>
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </div>
          </div>
        </CardHeader>
 
        <CardContent className="space-y-1.5 text-sm pl-4 pb-3">
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <Clock className="w-3.5 h-3.5" />
              <span className="text-xs">Process Time</span>
            </span>
            <span className="font-semibold text-foreground">{stage.stageTime}m</span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <Clock className="w-3.5 h-3.5" />
              <span className="text-xs">Wait Time</span>
            </span>
            <span className="font-semibold text-foreground">{stage.waitTime}m</span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <Percent className="w-3.5 h-3.5" />
              <span className="text-xs">Reject</span>
            </span>
            <span className="font-semibold text-foreground">{stage.rejectPercent}%</span>
          </div>

          <div className="pt-1.5 border-t border-border/30 mt-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1.5">
              <Users className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="truncate min-w-0 text-xs font-medium">{stage.people || "—"}</span>
            </div>

            <div className="flex items-center gap-1.5 text-sm text-muted-foreground mb-1.5">
              <Tooltip content={stage.process || ""}>
                <span className="flex items-center gap-1.5">
                  <Workflow className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="truncate min-w-0 text-xs">
                    {stage.process 
                      ? stage.process.length > 13 
                        ? stage.process.substring(0, 13) + "..." 
                        : stage.process
                      : "—"}
                  </span>
                </span>
              </Tooltip>
            </div>

            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Tooltip content={stage.technology || ""}>
                <span className="flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="truncate min-w-0 text-xs">
                    {stage.technology 
                      ? stage.technology.length > 13 
                        ? stage.technology.substring(0, 13) + "..." 
                        : stage.technology
                      : "—"}
                  </span>
                </span>
              </Tooltip>
            </div>
          </div>
        </CardContent>
 
        <CardFooter className="pt-2 pb-3 text-[11px] flex items-center justify-between bg-muted/20 border-t border-border/30">
          <div className="text-xs font-bold text-foreground">
            Total: <span className="text-primary">{total}m</span>
          </div>
          <div className="text-xs font-bold text-foreground">
            Eff: <span className="text-green-600 dark:text-green-400">{efficiency}%</span>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
 