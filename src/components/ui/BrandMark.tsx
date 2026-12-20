import React from "react";

interface BrandMarkProps {
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg";
}

export function BrandMark({ variant = "dark", size = "md" }: BrandMarkProps) {
  const sizes = {
    sm: "h-8 w-8",
    md: "h-10 w-10",
    lg: "h-12 w-12",
  };

  const bgClass =
    variant === "light"
      ? "bg-white/15 border-kraft-300/40 text-kraft-200"
      : "bg-borravino-700 border-borravino-800 text-kraft-200";

  return (
    <span
      className={`inline-flex items-center justify-center rounded-xl border ${sizes[size]} ${bgClass} shrink-0 shadow-xs`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 36 36"
        className="h-5/6 w-5/6"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M18 29C18 21.5 18 14 18 8"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M18 19C14.2 19 11 16.5 10.5 12.2C14.2 12.2 17.5 14.8 18 19Z"
          fill="currentColor"
          fillOpacity="0.88"
        />
        <path
          d="M18 15C21.8 15 25 12.5 25.5 8.2C21.8 8.2 18.5 10.8 18 15Z"
          fill="currentColor"
          fillOpacity="0.65"
        />
        <path
          d="M12.5 25.5C14.5 27.5 21.5 27.5 23.5 25.5"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeOpacity="0.8"
        />
      </svg>
    </span>
  );
}
