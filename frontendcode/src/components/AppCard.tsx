import Link from "next/link";
import { AppData } from "@/types";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Trash2, ArrowRight, Calendar } from "lucide-react";
import ExportAppButton from "@/components/ExportAppButton";

interface AppCardProps {
  app: AppData;
  onDelete: (id: string) => void;
}

export function AppCard({ app, onDelete }: AppCardProps) {
  return (
    <Card className="hover:shadow-xl transition-all duration-300 group border-border/50 bg-gradient-to-br from-card to-card/50 hover:border-primary/30">
      <CardHeader className="pb-4">
        <CardTitle className="group-hover:text-primary transition-colors text-xl">
          {app.name}
        </CardTitle>
        <CardDescription className="flex items-center gap-1.5 text-xs">
          <Calendar className="w-3.5 h-3.5" />
          {new Date(app.createdAt).toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
          })}
        </CardDescription>
      </CardHeader>

      <CardContent className="pb-4">
        <p className="text-sm text-muted-foreground line-clamp-2 min-h-[2.5rem]">
          {app.description || "No description provided."}
        </p>
      </CardContent>

      <CardFooter className="flex justify-between items-center pt-4 border-t border-border/50">
        <div className="flex items-center gap-2">
          <Button
            variant="destructive"
            size="sm"
            onClick={() => onDelete(app.id)}
            className="opacity-70 group-hover:opacity-100 transition-opacity"
          >
            <Trash2 className="w-3.5 h-3.5 mr-1.5" />
            Delete
          </Button>
          <ExportAppButton appId={app.id} />
        </div>

        <Link href={`/apps/${app.id}`}>
          <Button 
            size="sm"
            className="shadow-md hover:shadow-lg transition-all font-semibold"
          >
            View Map
            <ArrowRight className="w-4 h-4 ml-1.5" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}

