"use client";
import Link from "next/link";
import { Activity, ArrowRight, CheckCircle2, Film, Scissors } from "lucide-react";
import { IngestPanel } from "@/components/app/ingest";
import { JobProgress } from "@/components/app/status";
import { VideoCard } from "@/components/app/video-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { api, type Job, type Video } from "@/lib/api";
import { useResource } from "@/lib/hooks";

export default function Dashboard() {
  const videos = useResource(() => api<Video[]>("/api/videos"), [], { poll: () => true, interval: 2000 });
  const jobs = useResource(() => api<Job[]>("/api/jobs?status=queued,running&limit=20"), [], { poll: () => true, interval: 1500 });
  const reload = () => {
    videos.reload();
    jobs.reload();
  };
  const list = videos.data ?? [];
  const stats = [
    { label: "Videos", value: list.length, icon: Film },
    { label: "Ready with clips", value: list.filter((v) => v.status === "analyzed").length, icon: CheckCircle2 },
    { label: "Recommended clips", value: list.reduce((a, v) => a + v.clip_count, 0), icon: Scissors },
    { label: "Running jobs", value: jobs.data?.length ?? 0, icon: Activity },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Haiti Smart Clipper</h1>
        <p className="text-sm text-muted-foreground">Find and extract the newsworthy moments in long Haitian Creole interviews, press conferences, podcasts and livestreams.</p>
      </header>

      {videos.error && <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">{videos.error}</div>}

      <IngestPanel onAdded={reload} />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <Card key={label} className="py-4">
            <CardContent className="flex items-center gap-3">
              <div className="rounded-lg bg-primary/15 p-2 text-primary">
                <Icon className="size-4" />
              </div>
              <div>
                <div className="text-xl font-semibold tabular-nums">{value}</div>
                <div className="text-xs text-muted-foreground">{label}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {jobs.data && jobs.data.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Processing</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {jobs.data.map((j) => {
              const v = list.find((x) => x.id === j.video_id);
              return (
                <div key={j.id} className="space-y-1">
                  {v && (
                    <Link href={`/videos/${v.id}`} className="text-sm font-medium hover:text-primary">
                      {v.title}
                    </Link>
                  )}
                  <JobProgress job={j} onChange={reload} />
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recent videos</h2>
          <Link href="/library" className="flex items-center gap-1 text-sm text-primary hover:underline">
            Full library <ArrowRight className="size-3.5" />
          </Link>
        </div>
        {list.length === 0 && !videos.loading ? (
          <div className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">No videos yet. Paste a link or upload a file to start.</div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {list.slice(0, 8).map((v) => (
              <VideoCard key={v.id} video={v} onChange={reload} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
