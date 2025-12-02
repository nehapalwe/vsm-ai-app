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
import { Trash2, ArrowRight } from "lucide-react";
import ExportAppButton from "@/components/ExportAppButton";

interface AppCardProps {
  app: AppData;
  onDelete: (id: string) => void;
}

export function AppCard({ app, onDelete }: AppCardProps) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <CardTitle>{app.name}</CardTitle>
        <CardDescription>
          Created on {new Date(app.createdAt).toLocaleDateString()}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <p className="text-sm text-muted-foreground line-clamp-2">
          {app.description || "No description provided."}
        </p>
      </CardContent>

      <CardFooter className="flex justify-between items-center">
        <Button
          variant="destructive"
          size="sm"
          onClick={() => onDelete(app.id)}
        >
          <Trash2 className="w-4 h-4 mr-2" />
          Delete
        </Button>

        <div className="flex items-center gap-2">
          {/* Export button (CSV, frontend-only) */}
          <ExportAppButton appId={app.id} />

          <Link href={`/apps/${app.id}`}>
            <Button size="sm">
              View Map
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </CardFooter>
    </Card>
  );
}
