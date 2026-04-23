"use client";

import { ChangeEvent } from "react";
import Image from "next/image";
import { Firearm } from "@/lib/types";
import { Input } from "@/components/ui/input";
import { FirearmGrid } from "@/components/FirearmGrid";

export function ImageUpload({
  preview,
  firearms,
  onUpload
}: {
  preview: string | null;
  firearms: Firearm[];
  onUpload: (value: string | null) => void;
}) {
  const handle = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return onUpload(null);
    const url = URL.createObjectURL(file);
    onUpload(url);
  };

  return (
    <div className="glass space-y-4 rounded-xl p-4">
      <h3 className="text-lg font-semibold">Upload & Match</h3>
      <Input type="file" accept="image/*" onChange={handle} />
      {preview && (
        <>
          <div className="relative h-52 w-full overflow-hidden rounded-lg border border-border">
            <Image src={preview} alt="Uploaded firearm preview" fill className="object-contain" />
          </div>
          <p className="text-sm text-muted">Select the matching firearm from our database:</p>
          <FirearmGrid firearms={firearms} />
        </>
      )}
    </div>
  );
}
