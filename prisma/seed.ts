/**
 * Seeds SANAD with clearly labeled FICTIONAL demonstration data.
 * Safe to re-run: it removes previous demo records (isDemo = true) first and
 * leaves any real records untouched.
 *
 *   npm run db:seed
 */
import { db } from "../src/lib/db";
import { buildSearchText } from "../src/lib/normalize";
import { CATEGORIES, LOCALITIES, OPPORTUNITIES, SPEC_LABELS, SUPPLIERS } from "./demo-data";

const DAY = 86_400_000;

async function main() {
  console.log("Seeding SANAD demo data …");

  // Remove previous demo data (cascade removes products, favorites, RFQs on them)
  await db.opportunity.deleteMany({ where: { isDemo: true } });
  await db.supplier.deleteMany({ where: { isDemo: true } });

  for (const [i, c] of CATEGORIES.entries()) {
    await db.category.upsert({
      where: { slug: c.slug },
      update: { nameAr: c.nameAr, nameEn: c.nameEn, icon: c.icon, sortOrder: i },
      create: { slug: c.slug, nameAr: c.nameAr, nameEn: c.nameEn, icon: c.icon, sortOrder: i },
    });
  }
  for (const l of LOCALITIES) {
    await db.locality.upsert({ where: { slug: l.slug }, update: { ...l }, create: { ...l } });
  }

  const cats = Object.fromEntries((await db.category.findMany()).map((c) => [c.slug, c]));
  const locs = Object.fromEntries((await db.locality.findMany()).map((l) => [l.slug, l]));

  let productCount = 0;
  for (const s of SUPPLIERS) {
    const loc = locs[s.locality];
    if (!loc) throw new Error(`Unknown locality ${s.locality}`);
    const updatedAt = new Date(Date.now() - s.daysAgo * DAY);
    const supplier = await db.supplier.create({
      data: {
        slug: s.slug,
        nameAr: s.nameAr,
        nameEn: s.nameEn,
        descriptionAr: s.descAr,
        descriptionEn: s.descEn,
        localityId: loc.id,
        serviceAreaAr: s.areaAr,
        serviceAreaEn: s.areaEn,
        // example.com is a reserved domain — no real inbox is targeted.
        email: `${s.slug}@example.com`,
        phone: null,
        logoColor: s.color,
        isDemo: true,
        verificationStatus: "NONE",
        searchText: buildSearchText(s.nameAr, s.nameEn, s.descAr, s.descEn, loc.nameAr, loc.nameEn),
        updatedAt,
        categories: { create: s.cats.map((slug) => ({ categoryId: cats[slug].id })) },
      },
    });

    for (const p of s.products) {
      for (const k of Object.keys(p.specs)) if (!SPEC_LABELS[k]) throw new Error(`Missing spec label ${k}`);
      await db.product.create({
        data: {
          supplierId: supplier.id,
          categoryId: cats[p.cat].id,
          nameAr: p.nameAr,
          nameEn: p.nameEn,
          descriptionAr: p.descAr,
          descriptionEn: p.descEn,
          specs: JSON.stringify(p.specs),
          unitAr: p.unitAr,
          unitEn: p.unitEn,
          price: p.price,
          currency: "ILS",
          minOrderQty: p.moq,
          availability: p.availability,
          substituteGroup: p.group ?? null,
          material: p.material ?? null,
          isDemo: true,
          searchText: buildSearchText(p.nameAr, p.nameEn, p.descAr, p.descEn, p.keywords, cats[p.cat].nameAr),
          updatedAt,
        },
      });
      productCount++;
    }
  }

  for (const o of OPPORTUNITIES) {
    await db.opportunity.create({
      data: {
        type: o.type,
        titleAr: o.titleAr,
        titleEn: o.titleEn,
        descriptionAr: o.descAr,
        descriptionEn: o.descEn,
        categoryId: cats[o.cat].id,
        localityAr: o.locAr,
        localityEn: o.locEn,
        quantity: o.quantity,
        budgetMin: o.min,
        budgetMax: o.max,
        deadline: new Date(Date.now() + o.days * DAY),
        isDemo: true,
      },
    });
  }

  console.log(`✔ ${CATEGORIES.length} categories, ${LOCALITIES.length} localities, ${SUPPLIERS.length} demo suppliers, ${productCount} demo products, ${OPPORTUNITIES.length} demo opportunities`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
