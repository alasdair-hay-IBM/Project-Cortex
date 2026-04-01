import { type HTMLAttributes } from "react";

type Priority = "p1" | "p2" | "p3" | "p4" | "none";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  priority?: Priority;
}

const priorityBg: Record<Priority, string> = {
  p1: "bg-[var(--priority-p1)]",
  p2: "bg-[var(--priority-p2)]",
  p3: "bg-[var(--priority-p3)]",
  p4: "bg-surface",
  none: "bg-surface",
};

export function Card({
  priority = "none",
  className = "",
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={[
        "rounded-card p-6",
        "shadow-[var(--shadow-raised)]",
        "hover:shadow-[var(--shadow-hover)] hover:-translate-y-0.5",
        "transition-all duration-[var(--transition-hover)]",
        priorityBg[priority],
        className,
      ].join(" ")}
      {...props}
    >
      {children}
    </div>
  );
}
