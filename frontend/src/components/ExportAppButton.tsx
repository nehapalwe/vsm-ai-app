// src/components/ExportAppButton.tsx
import React, { useState } from "react";
import { CloudDownload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { exportAppToCsv } from "@/lib/exportAppCsv";

type Props = {
  appId: string;
  appName?: string;
  className?: string;
};

export default function ExportAppButton({ appId, className }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleExport() {
    setError(null);
    setLoading(true);
    try {
      await exportAppToCsv(appId);
    } catch (err: any) {
      console.error("Export failed", err);
      setError(err?.message ?? "Export failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={className}>
      <Button
        size="sm"
        variant="outline"
        onClick={handleExport}
        disabled={loading}
      >
        <CloudDownload className="w-4 h-4 mr-1" />
        {loading ? "Exporting..." : "Export"}
      </Button>
      {error && <div className="text-xs text-red-600 mt-1">{error}</div>}
    </div>
  );
}
