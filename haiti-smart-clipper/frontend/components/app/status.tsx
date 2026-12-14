"use client";
import { Loader2, RotateCcw, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { api, JOB_LABELS, type Job } from "@/lib/api";

const STATUS_VARIANT: Record<string, "success" | "info" | "warning" | "destructive" | "secondary"> = {
  ready: "success",
  transcribed: "info",
  analyzed: "success",
  error: "destructive",
  pending: "secondary",
  downloading: "warning",
  processing: "warning",
  transcribing: "warning",
  analyzing: "warning",
};

const STATUS_LABEL: Record<string, string> = {
  ready: "Ready to transcribe",
  transcribed: "Transcribed",
  analyzed: "Clips ready",
  error: "Error",
  pending: "Pending",
  downloading: "Downloading",
  processing: "Processing",
  transcribing: "Transcribing",
  analyzing: "Analyzing",
};

export function VideoStatusBadge({ status }: { status: string }) {
  const busy = ["downloading", "processing", "transcribing", "analyzing"].includes(status);
  return (
    <Badge variant={STATUS_VARIANT[status] ?? "secondary"}>
      {busy && <Loader2 className="animate-spin" />}
      {STATUS_LABEL[status] ?? status}
    </Badge>
  );
}

export function JobProgress({ job, onChange, compact = false }: { job: Job; onChange?: () => void; compact?: boolean }) {
  const active = job.status === "queued" || job.status === "running";
  const cancel = async () => {
    try {
      await api(`/api/jobs/${job.id}/cancel`, { method: "POST" });
      toast.info("Cancelling…");
      onChange?.();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };
  const retry = async () => {
    try {
      await api(`/api/jobs/${job.id}/retry`, { method: "POST" });
      toast.success("Job re-queued");
      onChange?.();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2 text-xs">
        {active ? <Loader2 className="size-3.5 animate-spin text-primary" /> : job.status === "failed" ? <XCircle className="size-3.5 text-destructive" /> : null}
        <span className="font-medium">{JOB_LABELS[job.type] ?? job.type}</span>
        <span className="truncate text-muted-foreground">{job.stage}</span>
        <span className="ml-auto tabular-nums text-muted-foreground">{active ? `${Math.round(job.progress * 100)}%` : job.status}</span>
        {active && !compact && (
          <Button size="xs" variant="ghost" onClick={cancel}>
            Cancel
          </Button>
        )}
        {(job.status === "failed" || job.status === "cancelled") && !compact && (
          <Button size="xs" variant="ghost" onClick={retry}>
            <RotateCcw /> Retry
          </Button>
        )}
      </div>
      {active && <Progress value={job.progress * 100} className="h-1.5" />}
      {job.status === "failed" && job.error && !compact && <p className="text-xs text-destructive">{job.error}</p>}
    </div>
  );
}
