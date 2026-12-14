"use client";
import Link from "next/link";
import { Download, FolderOpen, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { JobProgress } from "@/components/app/status";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api, exportZipUrl, JOB_LABELS, type ExportRecord, type Job, type Video } from "@/lib/api";
import { useResource } from "@/lib/hooks";
import { fmtBytes, fmtDate } from "@/lib/utils";

export default function HistoryPage() {
  const exportsRes = useResource(() => api<ExportRecord[]>("/api/exports"), [], { poll: (d) => !!d?.some((e) => e.status === "queued" || e.status === "running") });
  const jobsRes = useResource(() => api<Job[]>("/api/jobs?limit=200"), [], { poll: (d) => !!d?.some((j) => j.status === "queued" || j.status === "running") });
  const videosRes = useResource(() => api<Video[]>("/api/videos"), []);
  const titles = new Map((videosRes.data ?? []).map((v) => [v.id, v.title]));

  const removeExport = async (id: number) => {
    if (!confirm("Delete this export and its files from disk?")) return;
    try {
      await api(`/api/exports/${id}`, { method: "DELETE" });
      exportsRes.reload();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5 p-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Project history</h1>
        <p className="text-sm text-muted-foreground">Every export and processing job, kept locally.</p>
      </header>
      <Tabs defaultValue="exports">
        <TabsList>
          <TabsTrigger value="exports">Exports</TabsTrigger>
          <TabsTrigger value="jobs">Jobs</TabsTrigger>
        </TabsList>
        <TabsContent value="exports" className="space-y-3">
          {(exportsRes.data ?? []).map((e) => (
            <Card key={e.id} className="py-4">
              <CardHeader className="flex-row items-center gap-3">
                <CardTitle className="text-sm">
                  #{e.id} · {e.kind === "combined" ? "Combined video" : `${e.clip_ids.length} individual clip(s)`}
                </CardTitle>
                <Badge variant={e.status === "completed" ? "success" : e.status === "failed" ? "destructive" : "warning"}>{e.status}</Badge>
                <span className="ml-auto text-xs text-muted-foreground">{fmtDate(e.created_at)}</span>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <Link href={`/videos/${e.video_id}`} className="text-primary hover:underline">
                  {e.video_title}
                </Link>
                {e.job && (e.job.status === "running" || e.job.status === "queued" || e.job.status === "failed") && <JobProgress job={e.job} onChange={exportsRes.reload} />}
                {e.output_dir && (
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <FolderOpen className="size-3.5" /> {e.output_dir}
                  </p>
                )}
                <div className="flex gap-2">
                  {e.status === "completed" && (
                    <Button size="sm" asChild>
                      <a href={exportZipUrl(e.id)}>
                        <Download /> ZIP ({fmtBytes(e.files.reduce((a, f) => a + f.size, 0))})
                      </a>
                    </Button>
                  )}
                  <Button size="sm" variant="ghost" onClick={() => removeExport(e.id)}>
                    <Trash2 /> Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {exportsRes.data?.length === 0 && <div className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">No exports yet.</div>}
        </TabsContent>
        <TabsContent value="jobs">
          <Card className="py-0">
            <table className="w-full text-sm">
              <thead className="border-b text-left text-xs text-muted-foreground">
                <tr>
                  <th className="p-3">Job</th>
                  <th className="p-3">Video</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Attempts</th>
                  <th className="p-3">Created</th>
                  <th className="p-3">Details</th>
                </tr>
              </thead>
              <tbody>
                {(jobsRes.data ?? []).map((j) => (
                  <tr key={j.id} className="border-b last:border-0 align-top">
                    <td className="p-3">
                      #{j.id} {JOB_LABELS[j.type] ?? j.type}
                    </td>
                    <td className="p-3">{j.video_id ? <Link href={`/videos/${j.video_id}`} className="text-primary hover:underline">{titles.get(j.video_id) ?? `Video ${j.video_id}`}</Link> : "—"}</td>
                    <td className="p-3">
                      <Badge variant={j.status === "completed" ? "success" : j.status === "failed" ? "destructive" : j.status === "cancelled" ? "secondary" : "warning"}>{j.status}</Badge>
                    </td>
                    <td className="p-3 tabular-nums">
                      {j.attempts}/{j.max_attempts}
                    </td>
                    <td className="p-3 text-xs text-muted-foreground">{fmtDate(j.created_at)}</td>
                    <td className="w-80 p-3">
                      <JobProgress job={j} onChange={jobsRes.reload} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
