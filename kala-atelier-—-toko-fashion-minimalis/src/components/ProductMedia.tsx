import { useEffect, useState } from "react";
import { Shirt } from "lucide-react";
import type { GarmentPlateStyle } from "../types/store";

interface GarmentPlateProps {
  style: GarmentPlateStyle;
  colorHex: string;
  label: string;
  materialNote?: string;
}

function isDarkHex(hex: string): boolean {
  const cleaned = hex.replace("#", "");
  if (cleaned.length !== 6) return false;
  const r = parseInt(cleaned.slice(0, 2), 16);
  const g = parseInt(cleaned.slice(2, 4), 16);
  const b = parseInt(cleaned.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.5;
}

export function GarmentPlate({ style, colorHex, label, materialNote }: GarmentPlateProps) {
  const dark = isDarkHex(colorHex);
  const stroke = dark ? "rgba(255,255,255,0.48)" : "rgba(21,34,30,0.48)";
  const stitch = dark ? "rgba(255,255,255,0.25)" : "rgba(21,34,30,0.20)";
  const highlight = dark ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.38)";

  return (
    <div
      className="atelier-plate-bg relative flex h-full w-full flex-col items-center justify-center p-6 select-none"
      role="img"
      aria-label={`Ilustrasi pola ${label}`}
    >
      <svg
        viewBox="0 0 240 280"
        className="h-[74%] w-auto drop-shadow-[0_16px_26px_rgba(22,54,46,0.14)]"
        fill="none"
      >
        {style === "tee" && (
          <g>
            <path
              d="M84 34C96 46 144 46 156 34L194 56L216 96L184 114L170 86V242H70V86L56 114L24 96L46 56L84 34Z"
              fill={colorHex}
              stroke={stroke}
              strokeWidth="1.6"
              strokeLinejoin="round"
              style={{ transition: "fill 220ms ease" }}
            />
            <path
              d="M88 38C100 54 140 54 152 38"
              stroke={stroke}
              strokeWidth="1.5"
              fill={highlight}
            />
            <path d="M74 232H166" stroke={stitch} strokeWidth="1" strokeDasharray="3 3" />
            <path d="M70 86V110M170 86V110" stroke={stitch} strokeWidth="1" />
            <path d="M52 106L29 93M188 106L211 93" stroke={stitch} strokeWidth="1" strokeDasharray="3 3" />
          </g>
        )}

        {style === "mandarin-shirt" && (
          <g>
            <path
              d="M94 28H146L152 44L194 60L214 190L188 196L170 100V248H70V100L52 196L26 190L46 60L88 44L94 28Z"
              fill={colorHex}
              stroke={stroke}
              strokeWidth="1.6"
              strokeLinejoin="round"
              style={{ transition: "fill 220ms ease" }}
            />
            <rect
              x="94"
              y="28"
              width="52"
              height="16"
              fill={highlight}
              stroke={stroke}
              strokeWidth="1.4"
            />
            <path d="M120 44V248" stroke={stitch} strokeWidth="1.4" />
            {[64, 92, 120, 148, 176, 204].map((y) => (
              <circle key={y} cx="120" cy={y} r="2.2" fill={stroke} />
            ))}
            <rect x="136" y="88" width="24" height="26" stroke={stitch} strokeWidth="1" fill="none" />
            <path d="M70 238H170" stroke={stitch} strokeWidth="1" strokeDasharray="3 3" />
            <path d="M29 178L52 183M188 183L211 178" stroke={stitch} strokeWidth="1.2" />
          </g>
        )}

        {style === "trouser" && (
          <g>
            <path
              d="M66 32H174L180 62L166 250H132L120 112L108 250H74L60 62L66 32Z"
              fill={colorHex}
              stroke={stroke}
              strokeWidth="1.6"
              strokeLinejoin="round"
              style={{ transition: "fill 220ms ease" }}
            />
            <path d="M63 52H177" stroke={stroke} strokeWidth="1.3" />
            <path d="M120 32V98" stroke={stitch} strokeWidth="1.2" />
            <path d="M90 52L88 242M150 52L152 242" stroke={stitch} strokeWidth="1" strokeDasharray="4 4" />
            <path d="M74 62L84 94M166 62L156 94" stroke={stitch} strokeWidth="1.1" />
            <path d="M84 32V50M112 32V50M128 32V50M156 32V50" stroke={stroke} strokeWidth="1.5" />
            <path d="M75 238H107M133 238H165" stroke={stitch} strokeWidth="1" strokeDasharray="3 3" />
          </g>
        )}
      </svg>

      {materialNote && (
        <span className="mt-4 max-w-[90%] text-center text-[10.5px] font-medium leading-tight tracking-[0.08em] text-[#4A5954] uppercase">
          {materialNote}
        </span>
      )}
    </div>
  );
}

interface ProductMediaProps {
  src: string | null;
  alt: string;
  plateStyle?: GarmentPlateStyle | null;
  plateColorHex?: string;
  plateMaterial?: string;
  focalPoint?: string;
  scale?: number;
  className?: string;
  loading?: "lazy" | "eager";
}

export function ProductMedia({
  src,
  alt,
  plateStyle,
  plateColorHex = "#B95A3A",
  plateMaterial,
  focalPoint = "center top",
  scale = 1,
  className = "",
  loading = "lazy",
}: ProductMediaProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src && plateStyle) {
    return (
      <div className={`relative h-full w-full overflow-hidden ${className}`}>
        <GarmentPlate
          style={plateStyle}
          colorHex={plateColorHex}
          label={alt}
          materialNote={plateMaterial}
        />
      </div>
    );
  }

  if (!src || hasError) {
    return (
      <div
        className={`atelier-plate-bg flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center text-[#4A5954] ${className}`}
      >
        <Shirt className="h-8 w-8 stroke-[1.25] opacity-60" aria-hidden="true" />
        <span className="text-xs font-medium text-[#15221E]">{alt}</span>
      </div>
    );
  }

  return (
    <div className={`relative h-full w-full overflow-hidden bg-[#EFEAE0] ${className}`}>
      <img
        key={src}
        src={src}
        alt={alt}
        loading={loading}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        style={{
          objectPosition: focalPoint,
          transform: scale !== 1 ? `scale(${scale})` : undefined,
        }}
        className="animate-swatch-fade h-full w-full object-cover transition-transform duration-300"
      />
    </div>
  );
}
