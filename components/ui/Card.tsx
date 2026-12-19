import React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  accentColor?: string;
}

export function Card({
  interactive = false,
  accentColor,
  className = "",
  style,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-elevated)] p-5 shadow-[var(--shadow-sm)] sm:p-6 ${
        interactive
          ? "transition duration-[var(--dur)] ease-[var(--ease-out)] hover:-translate-y-0.5 hover:border-[#C5CBBF] hover:shadow-[var(--shadow-md)] motion-reduce:hover:translate-y-0"
          : ""
      } ${className}`}
      style={style}
      {...props}
    >
      {accentColor && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1"
          style={{ backgroundColor: accentColor }}
        />
      )}
      {children}
    </div>
  );
}
