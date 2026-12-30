import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type PillButtonProps = {
  href: string;
  children: ReactNode;
  variant?: "solid" | "ghost" | "outline";
  size?: "sm" | "md" | "lg";
  className?: string;
  external?: boolean;
  style?: React.CSSProperties;
};

const sizes = {
  sm: "h-12 px-6 text-[18px] leading-[21.6px] tracking-[-0.45px] md:text-[20px] md:leading-[24px] md:tracking-[-0.5px]",
  md: "h-12 px-6 text-[18px] leading-[21.6px] tracking-[-0.45px] md:text-[20px] md:leading-[24px] md:tracking-[-0.5px]",
  lg: "h-12 px-8 text-[18px] leading-[21.6px] tracking-[-0.45px] md:h-14 md:text-[24px] md:leading-[28.8px] md:tracking-[-0.6px]",
};

const variants = {
  solid: "bg-white text-black hover:bg-[rgb(229,229,234)]",
  ghost: "bg-white/10 text-white backdrop-blur-[24px] hover:bg-white/20",
  outline: "border bg-transparent hover:bg-white/5",
};

export function PillButton({ href, children, variant = "solid", size = "md", className, external, style }: PillButtonProps) {
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className={cn(
        "inline-flex items-center justify-center rounded-full font-medium whitespace-nowrap transition-colors duration-200",
        sizes[size],
        variants[variant],
        className,
      )}
      style={style}
    >
      {children}
    </a>
  );
}
