"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Firearm } from "@/lib/types";
import { Input } from "@/components/ui/input";
import { createFirearmFuse, searchFirearms } from "@/lib/search";

export function SearchBar({ firearms }: { firearms: Firearm[] }) {
  const [query, setQuery] = useState("");
  const fuse = useMemo(() => createFirearmFuse(firearms), [firearms]);
  const results = useMemo(() => searchFirearms(fuse, query), [fuse, query]);

  return (
    <div className="relative">
      <Input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Smart search by firearm, manufacturer, caliber, or type..."
        className="h-14 text-base"
      />
      {query.trim() && (
        <div className="absolute z-20 mt-2 w-full rounded-xl border border-border bg-card p-2">
          {results.length ? (
            results.map((item) => (
              <Link
                key={item.id}
                href={`/explore/${item.id}`}
                className="block rounded-md px-3 py-2 hover:bg-zinc-800"
              >
                {item.name} <span className="text-muted">({item.manufacturer})</span>
              </Link>
            ))
          ) : (
            <p className="px-3 py-2 text-sm text-muted">No results for &quot;{query}&quot;</p>
          )}
        </div>
      )}
    </div>
  );
}
