import { Briefcase, Cpu, Hammer, Package, Printer, Shirt, Truck, Wheat, type LucideIcon } from "lucide-react";

const MAP: Record<string, LucideIcon> = { package: Package, wheat: Wheat, shirt: Shirt, cpu: Cpu, printer: Printer, hammer: Hammer, truck: Truck, briefcase: Briefcase };

export function CategoryIcon({ icon, className = "h-5 w-5" }: { icon: string; className?: string }) {
  const I = MAP[icon] ?? Package;
  return <I className={className} aria-hidden="true" />;
}
