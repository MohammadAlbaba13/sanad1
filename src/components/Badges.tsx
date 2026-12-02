import { FlaskConical } from "lucide-react";

const AV: Record<string, string> = {
  IN_STOCK: "bg-forest-50 text-forest-700 ring-1 ring-forest-200",
  LIMITED: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
  OUT_OF_STOCK: "bg-red-50 text-red-700 ring-1 ring-red-200",
  UNKNOWN: "bg-sand-100 text-ink-500 ring-1 ring-sand-300",
};
const DOT: Record<string, string> = { IN_STOCK: "bg-forest-500", LIMITED: "bg-amber-500", OUT_OF_STOCK: "bg-red-500", UNKNOWN: "bg-ink-400" };

export function AvailabilityBadge({ value, label }: { value: string; label: string }) {
  return (
    <span className={`chip ${AV[value] ?? AV.UNKNOWN}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${DOT[value] ?? DOT.UNKNOWN}`} />
      {label}
    </span>
  );
}

export function DemoBadge({ label }: { label: string }) {
  return (
    <span className="chip bg-olive-50 text-olive-700 ring-1 ring-olive-200" title={label}>
      <FlaskConical className="h-3 w-3" aria-hidden="true" />
      {label}
    </span>
  );
}
