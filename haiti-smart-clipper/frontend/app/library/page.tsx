"use client";
import { useMemo, useState } from "react";
import { Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { VideoCard } from "@/components/app/video-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api, type Video } from "@/lib/api";
import { useResource } from "@/lib/hooks";

export default function LibraryPage() {
  const videos = useResource(() => api<Video[]>("/api/videos"), [], { poll: (d) => !!d?.some((v) => v.active_job), interval: 2000 });
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const list = useMemo(() => {
    const term = q.toLowerCase();
    return (videos.data ?? []).filter(
      (v) => (status === "all" || v.status === status) && (!term || v.title.toLowerCase().includes(term) || (v.source_url ?? "").toLowerCase().includes(term) || (v.uploader ?? "").toLowerCase().includes(term)),
    );
  }, [videos.data, q, status]);

  const remove = async (v: Video) => {
    if (!confirm(`Delete “${v.title}” with its transcript, clips and media files? Exports already saved stay on disk.`)) return;
    try {
      await api(`/api/videos/${v.id}`, { method: "DELETE" });
      toast.success("Video deleted");
      videos.reload();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 p-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Video library</h1>
          <p className="text-sm text-muted-foreground">{videos.data?.length ?? 0} videos stored locally</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
            <Input className="w-64 pl-8" placeholder="Search title, source, channel" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {["all", "analyzed", "transcribed", "ready", "processing", "downloading", "transcribing", "analyzing", "error"].map((s) => (
                <SelectItem key={s} value={s}>
                  {s === "all" ? "All statuses" : s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </header>
      {videos.error && <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">{videos.error}</div>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {list.map((v) => (
          <div key={v.id} className="relative">
            <VideoCard video={v} onChange={videos.reload} />
            <Button size="icon-sm" variant="secondary" className="absolute top-2 right-2 opacity-80 hover:opacity-100" onClick={() => remove(v)} aria-label="Delete video">
              <Trash2 />
            </Button>
          </div>
        ))}
      </div>
      {list.length === 0 && !videos.loading && <div className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">No videos match.</div>}
    </div>
  );
}
