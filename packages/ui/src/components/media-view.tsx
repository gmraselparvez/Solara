import Image from "next/image";
import { cn } from "../lib/cn";

/** A resolved media item from the dashboard's media library. */
export interface MediaAsset {
  id: string;
  kind: "image" | "video";
  url: string;
  alt: string;
  width: number | null;
  height: number | null;
}

/**
 * Renders an image (optimised with next/image) or a muted, looping video.
 * Every photo and video on the site comes from the media library through this.
 */
export function MediaView({
  media,
  className,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  priority = false,
  fill = false,
}: {
  media: MediaAsset;
  className?: string;
  sizes?: string;
  priority?: boolean;
  fill?: boolean;
}) {
  if (media.kind === "video") {
    return (
      <video
        className={cn("h-full w-full object-cover", className)}
        src={media.url}
        aria-label={media.alt || undefined}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
      />
    );
  }
  if (fill || !media.width || !media.height) {
    return (
      <Image
        src={media.url}
        alt={media.alt}
        fill
        sizes={sizes}
        priority={priority}
        quality={90}
        className={cn("object-cover", className)}
      />
    );
  }
  return (
    <Image
      src={media.url}
      alt={media.alt}
      width={media.width}
      height={media.height}
      sizes={sizes}
      priority={priority}
      quality={90}
      className={cn("h-auto w-full", className)}
    />
  );
}
