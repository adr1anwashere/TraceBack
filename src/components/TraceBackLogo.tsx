import React from "react";

interface TraceBackLogoProps {
  size?: number;
  className?: string;
}

/**
 * Stylized collegiate slab-serif "T." monogram framed inside an MIT Cardinal crest.
 * Adapts automatically between Light (#750014) and Dark (#EB4C60) themes via --tb-* tokens.
 */
export function TraceBackLogo({ size = 36, className = "" }: TraceBackLogoProps) {
  return (
    <div
      className={`inline-flex items-center justify-center rounded-sm shrink-0 select-none ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: "var(--tb-accent)",
        color: "var(--tb-accent-fg)",
        boxShadow: "inset 0 0 0 1.5px rgba(255, 255, 255, 0.22)",
      }}
      aria-hidden="true"
    >
      <svg
        width={Math.round(size * 0.89)}
        height={Math.round(size * 0.89)}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect
          x="2.5"
          y="2.5"
          width="31"
          height="31"
          rx="1.5"
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeWidth="1"
        />
        <path
          d="M7.5 8.5H25.5V14.2H22.2V12.2H18.7V23.8H21.6V27H11.4V23.8H14.3V12.2H10.8V14.2H7.5V8.5Z"
          fill="currentColor"
        />
        <rect x="24.2" y="22.8" width="4.4" height="4.2" rx="0.6" fill="currentColor" />
      </svg>
    </div>
  );
}
