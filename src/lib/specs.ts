export type Bi = { ar: string; en: string };

/** Labels for specification keys used in products. */
export const SPEC_LABELS: Record<string, Bi> = {
  capacity: { ar: "السعة", en: "Capacity" },
  material: { ar: "المادة", en: "Material" },
  foodSafe: { ar: "آمن للتلامس مع الطعام", en: "Food-contact safe" },
  microwave: { ar: "مناسب للميكروويف", en: "Microwave safe" },
  heat: { ar: "تحمّل الحرارة", en: "Heat tolerance" },
  lid: { ar: "الغطاء", en: "Lid" },
  leak: { ar: "مقاومة التسرّب", en: "Leak resistance" },
  pack: { ar: "التعبئة", en: "Pack size" },
  size: { ar: "المقاس", en: "Size" },
  weight: { ar: "الوزن", en: "Weight" },
  origin: { ar: "المنشأ", en: "Origin" },
  shelfLife: { ar: "مدة الصلاحية", en: "Shelf life" },
  printing: { ar: "الطباعة", en: "Printing" },
  composition: { ar: "التركيب", en: "Composition" },
  warranty: { ar: "الضمان", en: "Warranty" },
  leadTime: { ar: "مدة التنفيذ", en: "Lead time" },
  coverage: { ar: "التغطية", en: "Coverage" },
  temp: { ar: "درجة الحرارة", en: "Temperature" },
  finish: { ar: "التشطيب", en: "Finish" },
  compostable: { ar: "قابل للتحلل", en: "Compostable" },
};

/** Questions a buyer should ask before accepting a substitute, per group. */
export const SUBSTITUTE_QUESTIONS: Record<string, Bi[]> = {
  "food-container": [
    { ar: "هل العبوة معتمدة للتلامس المباشر مع الطعام، وهل تتوفر شهادة بذلك؟", en: "Is the container certified for direct food contact, and is there documentation?" },
    { ar: "هل تتحمّل الأطعمة الساخنة أو الدهنية دون تسرّب أو تشوّه؟", en: "Does it handle hot or oily food without leaking or deforming?" },
    { ar: "هل الغطاء محكم ومناسب للتوصيل؟", en: "Is the lid secure enough for delivery?" },
    { ar: "ما مدة التوريد الفعلية للكمية المطلوبة؟", en: "What is the actual lead time for the required quantity?" },
  ],
  "paper-bag": [
    { ar: "ما الحمولة القصوى التي يتحمّلها الكيس؟", en: "What maximum load can the bag carry?" },
    { ar: "هل يمكن الطباعة عليه بشعار المحل؟", en: "Can it be printed with the shop's logo?" },
  ],
  "olive-oil": [
    { ar: "ما موسم العصر ونسبة الحموضة الموثّقة؟", en: "Which pressing season and documented acidity?" },
    { ar: "هل العبوة معدنية أم بلاستيكية مخصصة للأغذية؟", en: "Is the container a tin or food-grade plastic?" },
  ],
  "shipping-box": [
    { ar: "ما عدد طبقات الكرتون وقوة التحمّل؟", en: "How many corrugated layers and what strength rating?" },
    { ar: "هل تتوفر المقاسات المخصّصة وبأي حد أدنى؟", en: "Are custom sizes available and at what minimum?" },
  ],
  "fabric": [
    { ar: "ما نسبة القطن الفعلية ووزن القماش (غرام/م²)؟", en: "What is the actual cotton ratio and fabric weight (gsm)?" },
    { ar: "هل يتم تثبيت اللون وتجربة الانكماش قبل التسليم؟", en: "Is the color fixed and shrinkage tested before delivery?" },
  ],
  "labels": [
    { ar: "هل الحبر والمادة مناسبان للتبريد والرطوبة؟", en: "Are the ink and stock suitable for refrigeration and humidity?" },
  ],
};

export const GENERIC_QUESTIONS: Bi[] = [
  { ar: "هل السعر شامل التوصيل وضريبة القيمة المضافة؟", en: "Does the price include delivery and VAT?" },
  { ar: "هل يمكن الحصول على عينة قبل الطلب الكامل؟", en: "Can you provide a sample before the full order?" },
];

