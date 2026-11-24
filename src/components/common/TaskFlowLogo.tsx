interface TaskFlowLogoProps {
  size?: number;
  showText?: boolean;
  collapsed?: boolean;
}

export function TaskFlowLogo({
  size = 24,
  showText = true,
  collapsed = false,
}: TaskFlowLogoProps) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="2"
          y="2"
          width="20"
          height="20"
          rx="5"
          stroke="var(--accent-primary)"
          strokeWidth="1.75"
        />
        <circle
          cx="12"
          cy="12"
          r="6.25"
          stroke="var(--accent-primary)"
          strokeWidth="1.25"
          strokeOpacity="0.35"
        />
        <path
          d="M8.5 12.2L10.9 14.6L15.7 9.5"
          stroke="var(--accent-primary)"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showText && !collapsed && (
        <span className="text-[15px] font-semibold tracking-tight text-[var(--text-primary)] whitespace-nowrap">
          TaskFlow
        </span>
      )}
    </div>
  );
}
