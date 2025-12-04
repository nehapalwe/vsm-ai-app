import { Stage } from "@/types";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Tooltip } from "@/components/ui/Tooltip";
import { Pencil, Trash2, Clock, Users, Settings, Cpu, Percent } from "lucide-react";

interface StageCardProps {
  stage: Stage;
  onEdit: (stage: Stage) => void;
  onDelete: (id: string) => void;
}

export function StageCard({ stage, onEdit, onDelete }: StageCardProps) {
  return (
    <Card className="mb-4 relative overflow-hidden border-l-4 border-l-primary hover:shadow-lg transition-shadow">
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary/80 via-primary/60 to-indigo-400/60" />
      <CardHeader className="pb-2 flex flex-row items-start justify-between space-y-0">
        <div className="relative pl-5">
          <span className="absolute left-0 top-1 inline-block w-2 h-2 rounded-full bg-primary-foreground/80" />
          <CardTitle className="text-lg font-bold">{stage.name}</CardTitle>
          <p className="text-sm text-foreground mt-1">Occurrences: {stage.occurrences}</p>
          <p className="text-sm text-muted-foreground mt-1 max-w-xl truncate">
            {stage.process || stage.description || "No description"}
          </p>
        </div>

          <div className="flex items-start gap-2">
          <span className="text-xs text-foreground mt-1">#{stage.order + 1}</span>
          <div className="flex space-x-1">
            <Button variant="ghost" size="icon" onClick={() => onEdit(stage)}>
              <Pencil className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-destructive hover:text-destructive"
              onClick={() => onDelete(stage.id)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <div className="flex items-center text-sm font-medium text-muted-foreground">
            <Clock className="w-4 h-4 mr-2" />
            Time Metrics
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="bg-secondary p-3 rounded-md border border-transparent text-muted-foreground">
              <span className="block text-sm">Stage Time</span>
              <span className="font-mono font-bold text-sm">{stage.stageTime}m</span>
            </div>
            <div className="bg-secondary p-3 rounded-md border border-transparent text-muted-foreground">
              <span className="block text-sm">Wait Time</span>
              <span className="font-mono font-bold text-sm">{stage.waitTime}m</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
            <Percent className="w-4 h-4" />
            <span>Reject: {stage.rejectPercent}%</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-start gap-2 text-muted-foreground">
            <Users className="w-4 h-4 mt-1" />
            <div>
              <div className="text-sm font-medium">People</div>
              <div className="text-xs">{stage.people || "N/A"}</div>
            </div>
          </div>

          <div className="flex items-start gap-2 text-muted-foreground">
            <Settings className="w-4 h-4 mt-1" />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium">Process</div>
              <Tooltip content={stage.process || ""}>
                <div className="text-xs truncate cursor-help">{stage.process || "N/A"}</div>
              </Tooltip>
            </div>
          </div>

          <div className="flex items-start gap-2 text-muted-foreground">
            <Cpu className="w-4 h-4 mt-1" />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium">Technology</div>
              <Tooltip content={stage.technology || ""}>
                <div className="text-xs truncate cursor-help">{stage.technology || "N/A"}</div>
              </Tooltip>
            </div>
          </div>

          {stage.observation && (
            <div className="flex items-start gap-2 text-muted-foreground">
              <span className="text-sm mt-1">💡</span>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium">Observation</div>
                <Tooltip content={stage.observation}>
                  <div className="text-xs truncate cursor-help italic">{stage.observation}</div>
                </Tooltip>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
