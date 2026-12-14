"use client";
import { useEffect, useState } from "react";
import { ExternalLink, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { api, PERMISSION_LABELS, type PermissionStatus, type VideoDetail } from "@/lib/api";
import { fmtBytes, fmtDate, fmtTime } from "@/lib/utils";

export function SourcePanel({ video, onSaved }: { video: VideoDetail; onSaved: () => void }) {
  const init = () => ({
    title: video.title,
    uploader: video.uploader ?? "",
    publication_date: video.publication_date ?? "",
    source_attribution: video.source_attribution ?? "",
    permission_status: video.permission_status,
    permission_notes: video.permission_notes ?? "",
  });
  const [form, setForm] = useState(init);
  const [saving, setSaving] = useState(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => setForm(init()), [video.id, video.updated_at]);

  const save = async () => {
    setSaving(true);
    try {
      await api(`/api/videos/${video.id}`, { method: "PATCH", json: { ...form, title: form.title.trim() || video.title, publication_date: form.publication_date || null } });
      toast.success("Source information saved");
      onSaved();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const info: [string, string][] = [
    ["Duration", fmtTime(video.duration, true)],
    ["Resolution", video.width ? `${video.width}×${video.height}` : "—"],
    ["Frame rate", video.fps ? `${Math.round(video.fps * 100) / 100} fps` : "—"],
    ["Codecs", [video.video_codec, video.audio_codec].filter(Boolean).join(" / ") || "—"],
    ["File size", fmtBytes(video.size_bytes)],
    ["Added", fmtDate(video.created_at)],
  ];

  return (
    <div className="space-y-4">
      <div className="space-y-1 text-xs">
        {video.source_url ? (
          <a href={video.source_url} target="_blank" rel="noreferrer" className="flex items-center gap-1 break-all text-primary hover:underline">
            <ExternalLink className="size-3 shrink-0" /> {video.source_url}
          </a>
        ) : (
          <p className="text-muted-foreground">Uploaded file: {video.original_filename}</p>
        )}
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 pt-2 sm:grid-cols-3">
          {info.map(([k, v]) => (
            <div key={k}>
              <div className="text-muted-foreground">{k}</div>
              <div className="tabular-nums">{v}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1 sm:col-span-2">
          <Label className="text-xs">Title</Label>
          <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Channel / uploader</Label>
          <Input value={form.uploader} onChange={(e) => setForm({ ...form, uploader: e.target.value })} />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Publication date</Label>
          <Input type="date" value={form.publication_date} onChange={(e) => setForm({ ...form, publication_date: e.target.value })} />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <Label className="text-xs">Source attribution (used in credits)</Label>
          <Input value={form.source_attribution} onChange={(e) => setForm({ ...form, source_attribution: e.target.value })} placeholder="e.g. Radio Télé Kiskeya, press conference 12 Dec 2026" />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <Label className="text-xs">Permission status</Label>
          <Select value={form.permission_status} onValueChange={(v) => setForm({ ...form, permission_status: v as PermissionStatus })}>
            <SelectTrigger data-testid="permission-select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(PERMISSION_LABELS).map(([k, l]) => (
                <SelectItem key={k} value={k}>
                  {l}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1 sm:col-span-2">
          <Label className="text-xs">Permission notes</Label>
          <Textarea rows={2} value={form.permission_notes} onChange={(e) => setForm({ ...form, permission_notes: e.target.value })} placeholder="Who granted permission, when, under what terms…" />
        </div>
      </div>
      <p className="text-xs text-muted-foreground">Reminder: extracting footage does not grant the right to republish it. Nothing in this app publishes anything.</p>
      <Button onClick={save} disabled={saving} size="sm">
        {saving ? <Loader2 className="animate-spin" /> : <Save />} Save source info
      </Button>
    </div>
  );
}
