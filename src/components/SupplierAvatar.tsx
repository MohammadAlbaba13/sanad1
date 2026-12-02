export function SupplierAvatar({ name, color, size = "md" }: { name: string; color: string; size?: "sm" | "md" | "lg" }) {
  const letter = name.replace(/^(ال)/, "").trim().charAt(0);
  const cls = size === "lg" ? "h-16 w-16 text-2xl rounded-2xl" : size === "sm" ? "h-9 w-9 text-sm rounded-lg" : "h-12 w-12 text-lg rounded-xl";
  return (
    <span className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden font-extrabold text-white ${cls}`} style={{ background: color }} aria-hidden="true">
      <span className="absolute -end-2 -top-2 h-8 w-8 rounded-full bg-white/15" />
      <span className="relative">{letter}</span>
    </span>
  );
}
