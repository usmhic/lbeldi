import { z } from 'zod';
import { CURRENCIES } from './currency';
import { LOCALES } from './locales';
import { ORDER_STATUSES, PRODUCT_CATEGORIES, PRODUCT_STATUSES, REGIONS } from './catalog';

export const localizedTextSchema = z
  .object({
    en: z.string().max(5000).optional(),
    fr: z.string().max(5000).optional(),
    es: z.string().max(5000).optional(),
    ar: z.string().max(5000).optional(),
  })
  .strict();

const slug = z
  .string()
  .min(3)
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and dashes');

export const registerSchema = z.object({
  email: z.email().max(200),
  password: z.string().min(8).max(200),
  name: z.string().min(1).max(120),
  accountType: z.enum(['buyer', 'cooperative']).default('buyer'),
  /** Required when accountType is "cooperative". */
  cooperativeName: z.string().min(2).max(120).optional(),
  region: z.enum(REGIONS).optional(),
  /** Language for emails. Defaults to French on the server. */
  locale: z.enum(LOCALES).optional(),
});
export type RegisterInput = z.infer<typeof registerSchema>;
/** What a client sends: fields with server defaults are optional. */
export type RegisterRequest = z.input<typeof registerSchema>;

/** A buyer who starts to sell. They keep their account. */
export const openCooperativeSchema = z.object({
  name: z.string().min(2).max(120),
  region: z.enum(REGIONS),
});
export type OpenCooperativeInput = z.infer<typeof openCooperativeSchema>;

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const storySectionSchema = z.object({
  title: localizedTextSchema,
  body: localizedTextSchema,
  imageUrl: z.url().optional().nullable(),
});
export type StorySectionInput = z.infer<typeof storySectionSchema>;

export const updateCooperativeSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  region: z.enum(REGIONS).optional(),
  city: z.string().max(120).optional(),
  foundedYear: z.number().int().min(1900).max(2100).optional().nullable(),
  memberCount: z.number().int().min(1).max(100000).optional().nullable(),
  womenLed: z.boolean().optional(),
  tagline: localizedTextSchema.optional(),
  story: localizedTextSchema.optional(),
  storySections: z.array(storySectionSchema).max(12).optional(),
  certifications: z.array(z.string().max(80)).max(20).optional(),
  logoUrl: z.url().optional().nullable(),
  coverUrl: z.url().optional().nullable(),
  contactEmail: z.email().optional().nullable(),
  phone: z.string().max(40).optional().nullable(),
});
export type UpdateCooperativeInput = z.infer<typeof updateCooperativeSchema>;

const productFields = {
  slug: slug.optional(),
  title: localizedTextSchema,
  description: localizedTextSchema,
  howItsMade: localizedTextSchema,
  category: z.enum(PRODUCT_CATEGORIES),
  /** Price in MAD centimes. */
  priceMad: z.number().int().min(100).max(100_000_000),
  stock: z.number().int().min(0).max(1_000_000),
  weightGrams: z.number().int().min(1).max(100_000).optional().nullable(),
  images: z.array(z.url()).max(10),
  status: z.enum(PRODUCT_STATUSES),
};

export const productInputSchema = z.object({
  ...productFields,
  description: productFields.description.default({}),
  howItsMade: productFields.howItsMade.default({}),
  images: productFields.images.default([]),
  status: productFields.status.default('DRAFT'),
});
export type ProductInput = z.infer<typeof productInputSchema>;

/** Partial update: no defaults, so fields that are not sent stay as they are. */
export const updateProductSchema = z.object(productFields).partial();
export type UpdateProductInput = z.infer<typeof updateProductSchema>;

export const addressSchema = z.object({
  fullName: z.string().min(1).max(120),
  line1: z.string().min(1).max(200),
  line2: z.string().max(200).optional(),
  city: z.string().min(1).max(120),
  postalCode: z.string().max(20).optional(),
  country: z.string().length(2, 'Use a two-letter country code'),
  phone: z.string().max(40).optional(),
});
export type Address = z.infer<typeof addressSchema>;

export const checkoutSchema = z.object({
  items: z
    .array(z.object({ productId: z.string().min(1), quantity: z.number().int().min(1).max(100) }))
    .min(1)
    .max(50),
  shippingAddress: addressSchema,
  /** The currency the buyer was browsing in, recorded for their receipt. */
  displayCurrency: z.enum(CURRENCIES).default('MAD'),
  /** The buyer's language, passed to hosted payment pages that support it. */
  locale: z.enum(LOCALES).optional(),
});
export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const updateOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
  trackingNumber: z.string().max(80).optional(),
});
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;

export const reviewCooperativeSchema = z.object({
  decision: z.enum(['VERIFIED', 'REJECTED', 'SUSPENDED']),
  note: z.string().max(1000).optional(),
});
export type ReviewCooperativeInput = z.infer<typeof reviewCooperativeSchema>;

/** What an admin can change about an account. */
export const updateUserSchema = z
  .object({
    suspended: z.boolean().optional(),
    admin: z.boolean().optional(),
    note: z.string().max(1000).optional(),
  })
  .refine((v) => v.suspended !== undefined || v.admin !== undefined, 'Nothing to change');
export type UpdateUserInput = z.infer<typeof updateUserSchema>;

/** Keeps a product out of the shop. The cooperative reads the reason. */
export const hideProductSchema = z.object({
  hidden: z.boolean(),
  reason: z.string().max(500).optional(),
});
export type HideProductInput = z.infer<typeof hideProductSchema>;
