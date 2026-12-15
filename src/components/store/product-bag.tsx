import { cn } from "@/lib/utils";
import { ROAST_META, type RoastLevel } from "@/lib/constants";

type BagProduct = {
  id: number;
  name: string;
  roastLevel: RoastLevel;
  origin: { country: string; region?: string | null; accent: string };
};

export function ProductBag({
  product,
  className,
  muted = false,
}: {
  product: BagProduct;
  className?: string;
  muted?: boolean;
}) {
  const gradientId = `bag-body-${product.id}`;
  const labelId = `bag-label-${product.id}`;
  const accent = product.origin.accent;

  return (
    <svg
      viewBox="0 0 320 400"
      className={cn("h-auto w-full", muted && "opacity-60 grayscale", className)}
      role="img"
      aria-label={`${product.name} coffee bag`}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3a271c" />
          <stop offset="55%" stopColor="#241811" />
          <stop offset="100%" stopColor="#160e09" />
        </linearGradient>
        <linearGradient id={labelId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fbf7ef" />
          <stop offset="100%" stopColor="#f1e6d4" />
        </linearGradient>
      </defs>

      {/* floor shadow */}
      <ellipse cx="160" cy="366" rx="104" ry="14" fill="#19100b" opacity="0.16" />

      {/* bag body */}
      <path
        d="M66 82 H254 L262 112 V342 Q262 358 246 358 H74 Q58 358 58 342 V112 Z"
        fill={`url(#${gradientId})`}
      />
      {/* side gusset */}
      <path d="M66 82 L58 112 V342 Q58 354 66 356 V82 Z" fill="#120b07" opacity="0.55" />
      <path d="M254 82 L262 112 V342 Q262 354 254 356 V82 Z" fill="#4a3324" opacity="0.35" />

      {/* top crimp */}
      <rect x="62" y="56" width="196" height="30" rx="6" fill="#1d130d" />
      <g stroke="#6f523c" strokeWidth="1.2" opacity="0.5">
        {Array.from({ length: 18 }).map((_, index) => (
          <line key={index} x1={72 + index * 10.4} y1="62" x2={72 + index * 10.4} y2="80" />
        ))}
      </g>

      {/* degassing valve */}
      <circle cx="206" cy="126" r="9" fill="#100a06" opacity="0.7" />
      <circle cx="206" cy="126" r="5" fill="#2c1d14" />

      {/* label */}
      <rect x="84" y="148" width="152" height="164" rx="8" fill={`url(#${labelId})`} />
      <rect x="84" y="148" width="152" height="10" rx="5" fill={accent} />

      <text
        x="160"
        y="179"
        textAnchor="middle"
        fill="#6b4c3a"
        fontSize="8"
        fontWeight="700"
        letterSpacing="3"
        fontFamily="var(--font-manrope), sans-serif"
      >
        COFFEE HUB
      </text>

      <text
        x="160"
        y="213"
        textAnchor="middle"
        fill="#221610"
        fontSize={product.origin.country.length > 8 ? 22 : 25}
        fontFamily="var(--font-fraunces), Georgia, serif"
      >
        {product.origin.country}
      </text>
      {product.origin.region ? (
        <text
          x="160"
          y="231"
          textAnchor="middle"
          fill="#8b6b57"
          fontSize="9"
          letterSpacing="1.5"
          fontFamily="var(--font-manrope), sans-serif"
        >
          {product.origin.region.toUpperCase()}
        </text>
      ) : null}

      <line x1="112" y1="247" x2="208" y2="247" stroke="#d6c6b9" strokeWidth="1" />

      <text
        x="160"
        y="267"
        textAnchor="middle"
        fill="#533a2b"
        fontSize="10"
        fontWeight="600"
        letterSpacing="1"
        fontFamily="var(--font-manrope), sans-serif"
      >
        {ROAST_META[product.roastLevel].label.toUpperCase()} ROAST
      </text>
      <text
        x="160"
        y="283"
        textAnchor="middle"
        fill="#8b6b57"
        fontSize="8"
        letterSpacing="2"
        fontFamily="var(--font-manrope), sans-serif"
      >
        WHOLE BEAN · 250 G
      </text>

      {/* beans */}
      <g fill="#e7d6c1" opacity="0.9">
        <g transform="translate(103 331) rotate(-24)">
          <ellipse rx="10" ry="6.5" />
          <path d="M-9 0 Q0 -3 9 0" stroke="#3a271c" strokeWidth="1.1" fill="none" />
        </g>
        <g transform="translate(135 339) rotate(16)">
          <ellipse rx="9" ry="6" />
          <path d="M-8 0 Q0 -2.5 8 0" stroke="#3a271c" strokeWidth="1.1" fill="none" />
        </g>
        <g transform="translate(208 335) rotate(38)" opacity="0.6">
          <ellipse rx="10" ry="6.5" />
          <path d="M-9 0 Q0 -3 9 0" stroke="#3a271c" strokeWidth="1.1" fill="none" />
        </g>
      </g>
    </svg>
  );
}
