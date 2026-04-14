interface TimerRingProps {
  progress: number; // 0 to 1
  phase: "work" | "short_break" | "long_break";
  size?: number;
  strokeWidth?: number;
  children?: React.ReactNode;
  className?: string;
}

export function TimerRing({
  progress,
  phase,
  size = 400,
  strokeWidth = 16,
  children,
  className = "",
}: TimerRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - progress);

  const isBreak = phase === "short_break" || phase === "long_break";
  const strokeColor = isBreak ? "var(--color-accent)" : "var(--color-primary)";

  return (
    <div
      className={["relative w-full", className].join(" ").trim()}
      style={{ maxWidth: size, aspectRatio: "1 / 1" }}
    >
      <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full">
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-muted)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        {/* Progress arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          className="transition-all duration-300 ease-linear"
        />
      </svg>
      {/* Center content */}
      <div className="absolute inset-0 flex items-center justify-center">
        {children}
      </div>
    </div>
  );
}
