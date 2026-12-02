import { parseSpecs } from "./format";

/** Serializable shapes passed from server to client components. */
export type ProductDTO = {
  id: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  unitAr: string;
  unitEn: string;
  price: number | null;
  minOrderQty: number | null;
  availability: string;
  isDemo: boolean;
  updatedAt: string;
  specs: Record<string, { ar: string; en: string }>;
  category: { slug: string; nameAr: string; nameEn: string; icon: string };
  supplier: { id: string; slug: string; nameAr: string; nameEn: string; logoColor: string; isDemo: boolean; locality: { nameAr: string; nameEn: string } };
};

type ProductLike = {
  id: string; nameAr: string; nameEn: string; descriptionAr: string; descriptionEn: string; unitAr: string; unitEn: string;
  price: number | null; minOrderQty: number | null; availability: string; isDemo: boolean; updatedAt: Date; specs: string;
  category: { slug: string; nameAr: string; nameEn: string; icon: string };
  supplier: { id: string; slug: string; nameAr: string; nameEn: string; logoColor: string; isDemo: boolean; locality: { nameAr: string; nameEn: string } };
};

export function toProductDTO(p: ProductLike): ProductDTO {
  return {
    id: p.id,
    nameAr: p.nameAr,
    nameEn: p.nameEn,
    descriptionAr: p.descriptionAr,
    descriptionEn: p.descriptionEn,
    unitAr: p.unitAr,
    unitEn: p.unitEn,
    price: p.price,
    minOrderQty: p.minOrderQty,
    availability: p.availability,
    isDemo: p.isDemo,
    updatedAt: p.updatedAt.toISOString(),
    specs: parseSpecs(p.specs),
    category: { slug: p.category.slug, nameAr: p.category.nameAr, nameEn: p.category.nameEn, icon: p.category.icon },
    supplier: {
      id: p.supplier.id,
      slug: p.supplier.slug,
      nameAr: p.supplier.nameAr,
      nameEn: p.supplier.nameEn,
      logoColor: p.supplier.logoColor,
      isDemo: p.supplier.isDemo,
      locality: { nameAr: p.supplier.locality.nameAr, nameEn: p.supplier.locality.nameEn },
    },
  };
}
