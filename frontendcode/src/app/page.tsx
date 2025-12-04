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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-card rounded-2xl shadow-2xl w-full max-w-lg mx-4 border border-border/50 animate-in zoom-in-95 duration-200">
        <div className="border-b border-border/50 px-6 py-5 flex items-center justify-between">
          <h2 className="text-xl font-bold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground transition-colors p-1 hover:bg-muted rounded-lg"
            aria-label="Close"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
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
      <div className="flex items-center justify-between mb-10">
        <div className="space-y-1">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            Value Stream Maps
          </h1>
          <p className="text-muted-foreground text-base">
            Visualize and optimize your application workflows
          </p>
        </div>
        <Button 
          onClick={() => setIsModalOpen(true)}
          className="shadow-lg hover:shadow-xl transition-all font-semibold"
          size="default"
        >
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
        <Card className="border-dashed border-2 hover:border-solid transition-all">
          <CardHeader>
            <CardTitle className="text-2xl">No apps yet</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-6 text-base">
              Get started by creating your first application to begin mapping its value stream stages and optimizing your workflow.
            </p>
            <Button 
              onClick={() => setIsModalOpen(true)}
              size="lg"
              className="shadow-md hover:shadow-lg transition-all"
            >
              <Plus className="w-5 h-5 mr-2" />
              Create Your First App
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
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
        title="Create New Application"
      >
        <form onSubmit={handleCreateApp} className="space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">App Name <span className="text-red-500">*</span></label>
            <Input
              value={newApp.name}
              onChange={(e) =>
                setNewApp((prev) => ({
                  ...prev,
                  name: e.target.value,
                }))
              }
              placeholder="e.g., E-Commerce Platform, Mobile Banking App"
              required
              className="h-11"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">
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
              placeholder="Describe your application and its purpose..."
              rows={4}
              className="resize-none"
            />
          </div>
          <div className="flex justify-end space-x-3 pt-4 border-t border-border/50">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsModalOpen(false)}
              className="px-6"
            >
              Cancel
            </Button>
            <Button type="submit" className="px-6 font-semibold shadow-md hover:shadow-lg transition-all">Create App</Button>
          </div>
        </form>
      </SimpleModal>
    </Layout>
  );
}