import type { ComponentPropsWithoutRef, JSX } from "react";
import { cn } from "@/lib/cn";

type PanelTag = "div" | "section" | "article" | "aside";

type GlassPanelProps = ComponentPropsWithoutRef<"div"> & {
  as?: PanelTag;
  glow?: boolean;
};

/** Frosted surface: .glass plus an optional luminous rotating border. Works in server and client trees. */
export function GlassPanel({ as: Tag = "div", glow = false, className, children, ...rest }: GlassPanelProps): JSX.Element {
  return (
    <Tag className={cn("glass rounded-card", glow && "glow-border", className)} {...rest}>
      {children}
    </Tag>
  );
}
