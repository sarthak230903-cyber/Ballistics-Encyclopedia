"use client";

import { categoryTabs } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function CategoryFilter({
  active,
  onChange
}: {
  active: (typeof categoryTabs)[number];
  onChange: (value: (typeof categoryTabs)[number]) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {categoryTabs.map((tab) => (
        <Button key={tab} variant={tab === active ? "default" : "outline"} onClick={() => onChange(tab)}>
          {tab}
        </Button>
      ))}
    </div>
  );
}
