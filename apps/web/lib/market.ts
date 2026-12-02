import { z } from "zod";

export const productInput = z.object({
  name: z.string().trim().min(2).max(140),
  commodityCode: z.string().trim().max(32).optional(),
  lotNumber: z.string().trim().min(2).max(80),
  harvestDate: z.iso.date().optional(),
  grade: z.string().trim().max(80).optional(),
  certificationIds: z.array(z.string().trim().max(100)).max(20).default([]),
  countryCode: z.string().trim().length(2).transform((value) => value.toUpperCase()),
  location: z.string().trim().min(2).max(200),
  quantity: z.coerce.number().positive().max(1_000_000_000),
  unitCode: z.string().trim().min(2).max(8).transform((value) => value.toUpperCase()),
  price: z.coerce.number().nonnegative().max(1_000_000_000),
  currencyCode: z.string().trim().length(3).transform((value) => value.toUpperCase()),
  status: z.enum(["draft", "available"]).default("available"),
});

export const productUpdate = productInput.partial().refine((value) => Object.keys(value).length > 0, "At least one field is required");

export const orderInput = z.object({
  productId: z.uuid(),
  quantity: z.coerce.number().positive().max(1_000_000_000),
  incoterm: z.string().trim().max(40).optional(),
  deliveryLocation: z.string().trim().min(2).max(240),
});

export const orderTransitions: Record<string, string[]> = {
  pending: ["accepted", "cancelled"], accepted: ["funded", "cancelled"], funded: ["shipped", "disputed"],
  shipped: ["delivered", "disputed"], delivered: ["completed", "disputed"], disputed: ["completed", "cancelled"],
};

export function canTransition(from: string, to: string) { return orderTransitions[from]?.includes(to) ?? false; }
