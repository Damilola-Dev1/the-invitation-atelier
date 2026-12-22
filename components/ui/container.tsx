import type { ReactNode } from "react";

/**
 * Responsive page container. Guests mostly arrive from WhatsApp on
 * phones, so padding is generous on mobile and the measure stays
 * readable on desktop instead of stretching full width.
 */
export function Container({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`mx-auto w-full max-w-3xl px-5 sm:px-8 lg:max-w-5xl ${className}`}>
      {children}
    </div>
  );
}