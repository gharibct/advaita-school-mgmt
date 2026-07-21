import { cn } from "@/lib/utils";

interface YouTubePlayerProps {
  videoId: string;
  title: string;
  className?: string;
}

export function YouTubePlayer({ videoId, title, className }: YouTubePlayerProps) {
  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-xl bg-black",
        className
      )}
      style={{ aspectRatio: "16 / 9" }}
    >
      <iframe
        className="absolute inset-0 h-full w-full"
        src={`https://www.youtube-nocookie.com/embed/${videoId}`}
        title={title}
        allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
      />
    </div>
  );
}
