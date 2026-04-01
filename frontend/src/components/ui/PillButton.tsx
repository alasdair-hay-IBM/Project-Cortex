import { type ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost";

interface PillButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

const variantStyles: Record<Variant, string> = {
  primary:
    "bg-primary text-surface hover:-translate-y-0.5",
  secondary:
    "bg-surface text-text hover:-translate-y-0.5",
  ghost:
    "bg-transparent text-muted hover:text-text",
};

export function PillButton({
  variant = "primary",
  className = "",
  children,
  ...props
}: PillButtonProps) {
  return (
    <button
      className={[
        "rounded-pill px-6 py-3 font-[family-name:var(--font-body)] text-sm font-medium",
        "shadow-[var(--shadow-raised)] active:shadow-[var(--shadow-pressed)]",
        "transition-all duration-[var(--transition-press)]",
        "min-h-[44px] cursor-pointer select-none",
        variantStyles[variant],
        className,
      ].join(" ")}
      {...props}
    >
      {children}
    </button>
  );
}
