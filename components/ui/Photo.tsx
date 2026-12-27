"use client";
import { useState } from "react";
import Image from "next/image";
import { ImageOff } from "lucide-react";

type PhotoProps = {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  position?: string;
  priority?: boolean;
};

/**
 * Photo fills its positioned parent. If the file is not in /public/images yet,
 * it shows a designed placeholder that names the missing file. Drop the file in
 * with the right name and the real photo appears; no code change is needed.
 */
export default function Photo({ src, alt, sizes, className = "", position, priority }: PhotoProps) {
  const [failed, setFailed] = useState(false);
  const name = (src.split("/").pop() ?? src).split("?")[0];

  if (failed) {
    return (
      <div
        className="photo-missing absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center"
        role="img"
        aria-label={`Photo placeholder for ${name}`}
      >
        <ImageOff size={22} aria-hidden="true" className="text-lime" />
        <span className="label hidden text-bone/70 sm:block">Photo coming soon</span>
        <span className="photo-tag label max-w-full truncate px-2 py-1 text-[0.65rem] tracking-[0.16em]">{name}</span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={className}
      style={position ? { objectPosition: position } : undefined}
      onError={() => setFailed(true)}
    />
  );
}
