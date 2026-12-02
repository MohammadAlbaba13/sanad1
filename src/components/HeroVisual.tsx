import { Bot, Check, Package, Shuffle } from "lucide-react";
import type { Lang } from "@/lib/i18n";

/** Abstract network of local businesses connected through SANAD (no maps or borders). */
export function HeroVisual({ lang }: { lang: Lang }) {
  const ar = lang === "ar";
  const nodes = [
    { x: 70, y: 70, l: ar ? "جنين" : "Jenin" },
    { x: 220, y: 40, l: ar ? "نابلس" : "Nablus" },
    { x: 330, y: 120, l: ar ? "رام الله" : "Ramallah" },
    { x: 90, y: 210, l: ar ? "طولكرم" : "Tulkarm" },
    { x: 300, y: 270, l: ar ? "بيت لحم" : "Bethlehem" },
    { x: 140, y: 330, l: ar ? "الخليل" : "Hebron" },
  ];
  const hub = { x: 200, y: 185 };
  return (
    <div className="relative mx-auto aspect-[4/4.2] w-full max-w-[30rem]">
      <div className="absolute inset-4 rounded-[2.5rem] bg-gradient-to-br from-forest-100 via-sand-100 to-olive-100" />
      <div className="absolute inset-4 rounded-[2.5rem] opacity-50 [background-image:radial-gradient(#acd1bc_1px,transparent_1px)] [background-size:18px_18px]" />
      <svg viewBox="0 0 400 400" className="relative h-full w-full" role="img" aria-label={ar ? "شبكة تربط المشاريع والموردين" : "Network connecting businesses and suppliers"}>
        {nodes.map((n, i) => (
          <line key={i} x1={hub.x} y1={hub.y} x2={n.x} y2={n.y} stroke="#4d916f" strokeWidth="1.6" strokeDasharray="5 5" className="animate-dash" opacity=".7" />
        ))}
        <path d={`M${nodes[5].x} ${nodes[5].y} Q 230 330 ${nodes[4].x} ${nodes[4].y}`} stroke="#9cab48" strokeWidth="2" fill="none" strokeDasharray="4 6" className="animate-dash" />
        <path d={`M${nodes[1].x} ${nodes[1].y} Q 300 60 ${nodes[2].x} ${nodes[2].y}`} stroke="#9cab48" strokeWidth="2" fill="none" strokeDasharray="4 6" className="animate-dash" />
        {nodes.map((n, i) => (
          <g key={i}>
            <circle cx={n.x} cy={n.y} r="17" fill="#fff" stroke="#acd1bc" strokeWidth="2" />
            <circle cx={n.x} cy={n.y} r="6" fill={i % 2 ? "#7f8d33" : "#2f7555"} />
            <text x={n.x} y={n.y + 34} textAnchor="middle" fontSize="13" fontWeight="700" fill="#2f3531" fontFamily="Cairo, sans-serif">{n.l}</text>
          </g>
        ))}
        <circle cx={hub.x} cy={hub.y} r="44" fill="#1f5f45" opacity=".12" />
        <circle cx={hub.x} cy={hub.y} r="31" fill="#1f5f45" />
        <path d="M188 197c0-6 3-10 7.3-12" stroke="#d4dba4" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        <path d="M212 197c0-6-3-10-7.3-12" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        <path d="M200 185c0-3 1.8-5 4.6-5.3-.1 2.9-1.9 5-4.6 5.3Z" fill="#b8c46f" />
      </svg>

      <div className="absolute start-0 top-10 w-52 animate-floaty rounded-2xl border border-sand-200 bg-white/95 p-3 shadow-lift backdrop-blur sm:-start-4">
        <div className="flex items-center gap-2 text-xs font-bold text-forest-700">
          <Bot className="h-4 w-4" /> {ar ? "المساعد الذكي" : "AI assistant"}
        </div>
        <p className="mt-1.5 text-xs leading-5 text-ink-600">{ar ? "«أحتاج علب طعام في الخليل…»" : "“I need food containers in Hebron…”"}</p>
      </div>
      <div className="absolute bottom-16 end-0 w-56 animate-floaty rounded-2xl border border-sand-200 bg-white/95 p-3 shadow-lift backdrop-blur [animation-delay:1.5s] sm:-end-4">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest-50 text-forest-700"><Package className="h-4 w-4" /></span>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold">{ar ? "3 موردين قريبين" : "3 nearby suppliers"}</p>
            <p className="text-[11px] text-ink-500">{ar ? "الخليل · حلحول · بيت لحم" : "Hebron · Halhul · Bethlehem"}</p>
          </div>
          <Check className="ms-auto h-4 w-4 text-forest-500" />
        </div>
      </div>
      <div className="absolute bottom-2 start-8 animate-floaty rounded-full border border-olive-200 bg-olive-50 px-3 py-1.5 text-xs font-bold text-olive-700 shadow-card [animation-delay:3s]">
        <Shuffle className="me-1 inline h-3.5 w-3.5" />
        {ar ? "بديل مقترح: علب كرافت ورقية" : "Suggested substitute: kraft boxes"}
      </div>
    </div>
  );
}
