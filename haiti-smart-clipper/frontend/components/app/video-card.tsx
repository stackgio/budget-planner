"use client";
import Link from "next/link";
import { Clock, Film, Scissors } from "lucide-react";
import { JobProgress, VideoStatusBadge } from "@/components/app/status";
import { thumbUrl, type Video } from "@/lib/api";
import { fmtDate, fmtTime } from "@/lib/utils";

export function VideoCard({ video, onChange }: { video: Video; onChange?: () => void }) {
  const thumb = video.has_thumbnail ? thumbUrl(video.id, video.updated_at) : video.remote_thumbnail_url;
  return (
    <div className="group overflow-hidden rounded-xl border bg-card transition-colors hover:border-primary/50">
      <Link href={`/videos/${video.id}`} className="block">
        <div className="relative aspect-video bg-muted">
          {thumb ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={thumb} alt="" className="size-full object-cover" />
          ) : (
            <div className="flex size-full items-center justify-center text-muted-foreground">
              <Film className="size-8" />
            </div>
          )}
          {video.duration != null && <span className="absolute right-2 bottom-2 rounded bg-black/75 px-1.5 py-0.5 text-xs tabular-nums">{fmtTime(video.duration)}</span>}
        </div>
      </Link>
      <div className="space-y-2 p-3">
        <Link href={`/videos/${video.id}`} className="line-clamp-2 text-sm font-medium group-hover:text-primary">
          {video.title}
        </Link>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <VideoStatusBadge status={video.status} />
          {video.clip_count > 0 && (
            <span className="flex items-center gap-1">
              <Scissors className="size-3" /> {video.clip_count} clips
            </span>
          )}
          <span className="flex items-center gap-1">
            <Clock className="size-3" /> {fmtDate(video.created_at)}
          </span>
        </div>
        {video.source_url && <p className="truncate text-xs text-muted-foreground">{video.source_url}</p>}
        {video.active_job && <JobProgress job={video.active_job} onChange={onChange} />}
        {video.status === "error" && video.error && <p className="line-clamp-3 text-xs text-destructive">{video.error}</p>}
      </div>
    </div>
  );
}
