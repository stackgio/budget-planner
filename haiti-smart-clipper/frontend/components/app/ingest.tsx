"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileVideo, Link2, Loader2, Search, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { api, uploadFiles, type Video } from "@/lib/api";
import { cn, fmtBytes, fmtTime } from "@/lib/utils";

const ACCEPT = ".mp4,.mov,.mkv,.webm,.m4v,video/mp4,video/quicktime,video/x-matroska,video/webm";

interface UrlInfo {
  platform: string;
  url: string;
  title: string;
  uploader: string | null;
  publication_date: string | null;
  remote_thumbnail_url: string | null;
  duration: number | null;
}

export function IngestPanel({ onAdded }: { onAdded?: () => void }) {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [info, setInfo] = useState<UrlInfo | null>(null);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [importing, setImporting] = useState(false);
  const [drag, setDrag] = useState(false);
  const [uploading, setUploading] = useState<{ names: string[]; size: number; progress: number } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const check = async () => {
    if (!url.trim()) return;
    setChecking(true);
    setUrlError(null);
    setInfo(null);
    try {
      setInfo(await api<UrlInfo>(`/api/videos/url/info?url=${encodeURIComponent(url.trim())}`));
    } catch (e) {
      setUrlError((e as Error).message);
    } finally {
      setChecking(false);
    }
  };

  const importUrl = async () => {
    setImporting(true);
    setUrlError(null);
    try {
      const r = await api<{ duplicate: boolean; message?: string; video: Video }>("/api/videos/url", { method: "POST", json: { url: url.trim() } });
      if (r.duplicate) toast.info(r.message ?? "Already imported");
      else toast.success("Import started — the video is downloading");
      setUrl("");
      setInfo(null);
      onAdded?.();
      if (r.duplicate) router.push(`/videos/${r.video.id}`);
    } catch (e) {
      setUrlError((e as Error).message);
    } finally {
      setImporting(false);
    }
  };

  const upload = async (files: File[]) => {
    if (!files.length) return;
    const size = files.reduce((a, f) => a + f.size, 0);
    setUploading({ names: files.map((f) => f.name), size, progress: 0 });
    try {
      const { results } = await uploadFiles(files, (p) => setUploading((u) => (u ? { ...u, progress: p } : u)));
      for (const r of results) {
        if (r.error) toast.error(`${r.filename}: ${r.error}`);
        else if (r.duplicate) toast.info(`${r.filename}: ${r.message}`);
        else toast.success(`${r.filename} uploaded — processing started`);
      }
      onAdded?.();
      const ok = results.filter((r) => r.video && !r.error);
      if (ok.length === 1) router.push(`/videos/${ok[0].video!.id}`);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setUploading(null);
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Link2 className="size-4 text-primary" /> Import from a link
          </CardTitle>
          <CardDescription>YouTube videos and livestream replays, and public Facebook or TikTok videos.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (info) {
                importUrl();
              } else {
                check();
              }
            }}
          >
            <Input placeholder="https://www.youtube.com/watch?v=…" value={url} onChange={(e) => { setUrl(e.target.value); setInfo(null); setUrlError(null); }} aria-label="Video URL" />
            <Button type="button" variant="secondary" onClick={check} disabled={!url.trim() || checking}>
              {checking ? <Loader2 className="animate-spin" /> : <Search />} Check
            </Button>
          </form>
          {info && (
            <div className="flex gap-3 rounded-lg border bg-background/40 p-3">
              {info.remote_thumbnail_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={info.remote_thumbnail_url} alt="" className="h-16 w-28 shrink-0 rounded object-cover" />
              )}
              <div className="min-w-0 flex-1 text-sm">
                <div className="line-clamp-2 font-medium">{info.title}</div>
                <div className="text-xs text-muted-foreground">
                  {info.platform} · {info.uploader ?? "unknown source"} · {fmtTime(info.duration)} {info.publication_date && `· ${info.publication_date}`}
                </div>
                <Button size="sm" className="mt-2" onClick={importUrl} disabled={importing}>
                  {importing && <Loader2 className="animate-spin" />} Import this video
                </Button>
              </div>
            </div>
          )}
          {urlError && (
            <div className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
              <p>{urlError}</p>
              <Button size="xs" variant="outline" className="mt-2" onClick={() => inputRef.current?.click()}>
                <Upload /> Upload the file manually instead
              </Button>
            </div>
          )}
          <p className="text-xs text-muted-foreground">Only publicly accessible videos are retrieved; no logins or cookies are used. Live streams can be imported after they end.</p>
        </CardContent>
      </Card>

      <Card
        className={cn("border-dashed transition-colors", drag && "border-primary bg-primary/5")}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          upload(Array.from(e.dataTransfer.files));
        }}
      >
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileVideo className="size-4 text-primary" /> Upload videos
          </CardTitle>
          <CardDescription>MP4, MOV, MKV or WebM. Several files at once, hours long is fine.</CardDescription>
        </CardHeader>
        <CardContent>
          <input ref={inputRef} type="file" accept={ACCEPT} multiple hidden onChange={(e) => { upload(Array.from(e.target.files ?? [])); e.target.value = ""; }} data-testid="file-input" />
          {uploading ? (
            <div className="space-y-2 rounded-lg border bg-background/40 p-4">
              <div className="flex items-center gap-2 text-sm">
                <Loader2 className="size-4 animate-spin text-primary" />
                Uploading {uploading.names.length} file(s) · {fmtBytes(uploading.size)}
                <span className="ml-auto tabular-nums">{Math.round(uploading.progress * 100)}%</span>
              </div>
              <Progress value={uploading.progress * 100} />
              <p className="truncate text-xs text-muted-foreground">{uploading.names.join(", ")}</p>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="flex w-full flex-col items-center gap-2 rounded-lg border border-dashed bg-background/30 px-4 py-8 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
            >
              <Upload className="size-6" />
              <span>
                Drag & drop video files here, or <span className="text-primary underline">browse</span>
              </span>
            </button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
