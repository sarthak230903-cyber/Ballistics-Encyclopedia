import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "secondary" | "outline";
}

export function Button({ className, variant = "default", ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:pointer-events-none disabled:opacity-50",
        variant === "default" && "bg-accent text-black hover:bg-accent/90",
        variant === "secondary" && "bg-secondary text-white hover:bg-secondary/90",
        variant === "outline" && "border border-border bg-transparent text-foreground hover:bg-card",
        className
      )}
      {...props}
    />
  );
}
