"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { resolveFirearmImage } from "@/lib/firearm-images";

export function FirearmImage({
  firearmId,
  firearmName,
  fallback,
  className
}: {
  firearmId: string;
  firearmName: string;
  fallback: string;
  className?: string;
}) {
  const src = useMemo(() => resolveFirearmImage(firearmId, fallback), [firearmId, fallback]);
  const [currentSrc, setCurrentSrc] = useState(src);

  return (
    <Image
      src={currentSrc}
      alt={firearmName}
      fill
      className={className}
      onError={() => setCurrentSrc("/images/firearm-placeholder.svg")}
      unoptimized={currentSrc.startsWith("https://upload.wikimedia.org")}
    />
  );
}
