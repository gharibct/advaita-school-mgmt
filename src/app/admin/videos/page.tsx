"use client";

import { useState } from "react";
import { Plus, Video as VideoIcon, Eye, Pencil, Search, ListVideo } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { YouTubePlayer } from "@/components/shared/youtube-player";
import { VideoForm } from "@/components/admin/video-form";
import { useVideos, useVideoUsage } from "@/features/videos/hooks";
import { formatDate, formatDuration } from "@/lib/format";
import type { Video } from "@/types";

export default function AdminVideosPage() {
  const [search, setSearch] = useState("");
  const { data, isLoading, isError, refetch } = useVideos({ search: search || undefined });
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState<Video | undefined>();
  const [previewVideo, setPreviewVideo] = useState<Video | undefined>();
  const [usageVideo, setUsageVideo] = useState<Video | undefined>();

  function openCreate() {
    setEditingVideo(undefined);
    setSheetOpen(true);
  }
  function openEdit(video: Video) {
    setEditingVideo(video);
    setSheetOpen(true);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Video Library</h2>
          <p className="text-sm text-muted-foreground">Reusable video recordings available for any course.</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Video
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search videos..." className="pl-8" aria-label="Search videos" />
      </div>

      {isLoading ? (
        <Skeleton className="h-96 w-full rounded-xl" />
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : !data || data.length === 0 ? (
        <EmptyState icon={VideoIcon} title="No videos yet" description="Add a video to reuse it across courses." actionLabel="Add Video" onAction={openCreate} />
      ) : (
        <div className="rounded-xl border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Original Date</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Usage</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((video) => (
                <TableRow key={video.id}>
                  <TableCell className="font-medium text-foreground">{video.title}</TableCell>
                  <TableCell>{formatDate(video.originalClassDate)}</TableCell>
                  <TableCell>{formatDuration(video.durationMinutes)}</TableCell>
                  <TableCell>
                    <button
                      type="button"
                      onClick={() => setUsageVideo(video)}
                      className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                    >
                      <ListVideo className="h-3.5 w-3.5" />
                      {video.usageCount} {video.usageCount === 1 ? "class" : "classes"}
                    </button>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={video.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon-sm" aria-label="Preview video" onClick={() => setPreviewVideo(video)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon-sm" aria-label="Edit video" onClick={() => openEdit(video)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="flex w-full flex-col sm:max-w-md">
          <SheetHeader>
            <SheetTitle>{editingVideo ? "Edit Video" : "Add Video"}</SheetTitle>
          </SheetHeader>
          <VideoForm video={editingVideo} onDone={() => setSheetOpen(false)} />
        </SheetContent>
      </Sheet>

      <Dialog open={!!previewVideo} onOpenChange={(open) => !open && setPreviewVideo(undefined)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{previewVideo?.title}</DialogTitle>
          </DialogHeader>
          {previewVideo ? <YouTubePlayer videoId={previewVideo.youtubeVideoId} title={previewVideo.title} /> : null}
        </DialogContent>
      </Dialog>

      <Dialog open={!!usageVideo} onOpenChange={(open) => !open && setUsageVideo(undefined)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Used in {usageVideo?.usageCount ?? 0} class(es)</DialogTitle>
          </DialogHeader>
          {usageVideo ? <VideoUsageList videoId={usageVideo.id} /> : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function VideoUsageList({ videoId }: { videoId: string }) {
  const usage = useVideoUsage(videoId);
  if (usage.isLoading) return <Skeleton className="h-24 w-full rounded-lg" />;
  if (!usage.data || usage.data.length === 0) {
    return <p className="text-sm text-muted-foreground">This video is not currently used in any class.</p>;
  }
  return (
    <div className="divide-y divide-border">
      {usage.data.map((u) => (
        <div key={u.classId} className="py-2 text-sm">
          <p className="font-medium text-foreground">{u.classTitle}</p>
          <p className="text-muted-foreground">{u.courseTitle}</p>
        </div>
      ))}
    </div>
  );
}
