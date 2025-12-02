"use client";
 
import { useEffect, useState } from "react";
import Layout from "@/components/Layout";
import { useStore } from "@/store/useStore";
import { AppCard } from "@/components/AppCard";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Plus } from "lucide-react";
 
import { useHasMounted } from "@/hooks/useHasMounted";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
 
interface SimpleModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}
 
function SimpleModal({
  isOpen,
  onClose,
  title,
  children,
}: SimpleModalProps) {
  if (!isOpen) return null;
 
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
      <div className="bg-background rounded-xl shadow-lg w-full max-w-lg mx-4">
        <div className="border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            ✕
          </button>
        </div>
        <div className="px-6 py-4">{children}</div>
      </div>
    </div>
  );
}
 
export default function HomePage() {
  const hasMounted = useHasMounted();
 
  // ✅ IMPORTANT: read each slice of state separately (no object selector)
  const apps = useStore((state) => state.apps);
  const addApp = useStore((state) => state.addApp);
  const deleteApp = useStore((state) => state.deleteApp);
  const loadApps = useStore((state) => state.loadApps);
  const loading = useStore((state) => state.loading);
  const error = useStore((state) => state.error);
 
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newApp, setNewApp] = useState({
    name: "",
    description: "",
  });
 
  useEffect(() => {
    loadApps().catch(() => {
      // error already stored in Zustand
    });
  }, [loadApps]);
 
  if (!hasMounted) {
    return null;
  }
 
  const handleCreateApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newApp.name.trim()) return;
 
    await addApp({
      name: newApp.name.trim(),
      description: newApp.description.trim(),
    });
 
    setNewApp({ name: "", description: "" });
    setIsModalOpen(false);
  };
 
  return (
    <Layout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Value Stream Maps
          </h1>
          <p className="text-muted-foreground">
            Manage your applications and their value stream stages.
          </p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          New App
        </Button>
      </div>
 
      {loading && (
        <p className="text-sm text-muted-foreground mb-4">
          Loading apps from the backend...
        </p>
      )}
 
      {error && (
        <p className="text-sm text-red-500 mb-4">{error}</p>
      )}
 
      {apps.length === 0 && !loading ? (
        <Card>
          <CardHeader>
            <CardTitle>No apps yet</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Create your first app to start mapping its stages.
            </p>
            <Button onClick={() => setIsModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create App
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {apps.map((app) => (
            <AppCard
              key={app.id}
              app={app}
              onDelete={deleteApp}
            />
          ))}
        </div>
      )}
 
      <SimpleModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create new app"
      >
        <form onSubmit={handleCreateApp} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Name</label>
            <Input
              value={newApp.name}
              onChange={(e) =>
                setNewApp((prev) => ({
                  ...prev,
                  name: e.target.value,
                }))
              }
              placeholder="e.g. Online Banking"
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Description
            </label>
            <Textarea
              value={newApp.description}
              onChange={(e) =>
                setNewApp((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              placeholder="Brief description..."
            />
          </div>
          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Create</Button>
          </div>
        </form>
      </SimpleModal>
    </Layout>
  );
}