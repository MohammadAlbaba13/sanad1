import { z } from "zod";

export const RfqBody = z.object({
  supplierId: z.string().min(1).max(40),
  productId: z.string().min(1).max(40).optional(),
  quantity: z.number().int().min(1).max(10_000_000),
  specifications: z.string().trim().max(1000).optional(),
  budget: z.number().min(0).max(100_000_000).optional(),
  deliveryLocality: z.string().trim().min(1).max(80),
  notes: z.string().trim().max(1000).optional(),
});

export const AssistantBody = z.object({ message: z.string().trim().min(2).max(500) });

export const AlternativesBody = z.object({
  product: z.string().trim().min(2).max(120),
  specs: z.string().trim().max(300).optional(),
  quantity: z.number().int().min(1).max(10_000_000).nullable().optional(),
  maxPrice: z.number().min(0).max(1_000_000).nullable().optional(),
  localitySlug: z.string().max(40).nullable().optional(),
  acceptSubstitutes: z.boolean().default(true),
});
