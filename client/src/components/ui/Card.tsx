import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  padding?: "sm" | "md" | "lg";
  interactive?: boolean;
}

const padClasses = {
  sm: "p-4",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-8",
};

export function Card({
  children,
  className = "",
  padding = "md",
  interactive = false,
}: CardProps) {
  return (
    <div
      className={`${interactive ? "card-3d-interactive" : "card-3d"} ${padClasses[padding]} ${className}`}
    >
      {children}
    </div>
  );
}
