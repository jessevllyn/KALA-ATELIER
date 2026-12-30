interface BrandMarkProps {
  name: string;
  inverted?: boolean;
}

export function BrandMark({ name, inverted = false }: BrandMarkProps) {
  const strokeColor = inverted ? "#FAF7F2" : "#16362E";
  const accentColor = inverted ? "#C79A4B" : "#B94A27";
  const textColor = inverted ? "text-[#FAF7F2]" : "text-[#16362E]";

  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 sm:gap-2.5">
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0 sm:h-6 sm:w-6"
      >
        <rect
          x="1.2"
          y="1.2"
          width="21.6"
          height="21.6"
          rx="4"
          stroke={strokeColor}
          strokeWidth="1.5"
        />
        <path
          d="M7.5 6V18M7.5 12.2L15 6M10.8 9.8L16.8 18"
          stroke={strokeColor}
          strokeWidth="1.6"
          strokeLinecap="square"
        />
        <circle cx="17.8" cy="6.4" r="1.4" fill={accentColor} />
      </svg>
      <span
        className={`text-[13px] font-semibold tracking-[0.11em] uppercase sm:text-[15px] sm:tracking-[0.16em] ${textColor}`}
      >
        {name}
      </span>
    </span>
  );
}
