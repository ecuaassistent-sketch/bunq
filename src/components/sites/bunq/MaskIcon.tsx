import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { ASSET } from "./data";

type MaskIconProps = {
  name: string;
  color?: string;
  size?: number;
  className?: string;
};

/** Single-colour icon rendered through a CSS mask, mirroring the source's mask-image icons. */
export function MaskIcon({ name, color = "currentColor", size = 20, className }: MaskIconProps) {
  const url = `url("${ASSET}/icons/${name}.svg")`;
  const style: CSSProperties = {
    width: size,
    height: size,
    backgroundColor: color,
    maskImage: url,
    WebkitMaskImage: url,
    maskSize: "contain",
    WebkitMaskSize: "contain",
    maskRepeat: "no-repeat",
    WebkitMaskRepeat: "no-repeat",
    maskPosition: "center",
    WebkitMaskPosition: "center",
  };
  return <span aria-hidden className={cn("inline-block shrink-0", className)} style={style} />;
}
