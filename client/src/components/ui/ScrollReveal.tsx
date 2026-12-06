import type { ReactNode } from "react";
import { useRevealOnScroll } from "../../hooks/useScrollTide";

interface ScrollRevealProps {
  children: ReactNode;
  delayMs?: number;
  direction?: "up" | "left" | "right" | "scale";
  className?: string;
}

const hiddenTransforms: Record<NonNullable<ScrollRevealProps["direction"]>, string> = {
  up: "opacity-0 translate-y-7 scale-[0.98]",
  left: "opacity-0 -translate-x-7",
  right: "opacity-0 translate-x-7",
  scale: "opacity-0 scale-95",
};

export function ScrollReveal({
  children,
  delayMs = 0,
  direction = "up",
  className = "",
}: ScrollRevealProps) {
  const { ref, visible } = useRevealOnScroll<HTMLDivElement>();

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transform-gpu transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        visible ? "translate-x-0 translate-y-0 scale-100 opacity-100" : hiddenTransforms[direction]
      } ${className}`}
    >
      {children}
    </div>
  );
}
