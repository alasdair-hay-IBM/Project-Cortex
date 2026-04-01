import { type InputHTMLAttributes, forwardRef } from "react";

type InputVariant = "standard" | "braindump";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  variant?: InputVariant;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ variant = "standard", className = "", ...props }, ref) => {
    const base = [
      "w-full bg-surface text-text font-[family-name:var(--font-body)]",
      "placeholder:text-muted",
      "transition-all duration-[var(--transition-hover)]",
      "outline-none",
    ];

    const variants: Record<InputVariant, string> = {
      standard: [
        "h-12 px-4 text-base rounded-card",
        "shadow-[var(--shadow-pressed)]",
        "focus:shadow-[var(--shadow-pressed),0_0_0_2px_var(--color-primary)]",
      ].join(" "),
      braindump: [
        "h-16 px-6 text-2xl rounded-card",
        "shadow-[var(--shadow-pressed)]",
        "focus:shadow-[var(--shadow-pressed),0_0_0_2px_var(--color-primary)]",
      ].join(" "),
    };

    return (
      <input
        ref={ref}
        className={[...base, variants[variant], className].join(" ")}
        {...props}
      />
    );
  }
);

Input.displayName = "Input";
