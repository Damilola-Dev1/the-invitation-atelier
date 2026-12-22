/**
 * Hairline separator in stone. Decorative by default; pass a label
 * only when the division itself carries meaning for screen readers.
 */
export function Separator({ label }: { label?: string }) {
  if (label) {
    return (
      <div role="separator" aria-label={label} className="flex items-center gap-4">
        <span aria-hidden="true" className="h-px flex-1 bg-stone" />
        <span className="text-eyebrow font-medium tracking-eyebrow text-wine uppercase">
          {label}
        </span>
        <span aria-hidden="true" className="h-px flex-1 bg-stone" />
      </div>
    );
  }

  return <hr aria-hidden="true" className="border-0 border-t border-stone" />;
}