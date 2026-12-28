import { z } from "zod";

export const HERO_SLIDE_LIMIT = 6;
export const GALLERY_PHOTO_LIMIT = 8;

const imageUrl = z
  .url("Image address is invalid.")
  .refine((value) => {
    try {
      const url = new URL(value);
      return (
        url.protocol === "https:" &&
        (url.hostname === "res.cloudinary.com" || url.hostname === "dodptt9f4zk9h.cloudfront.net")
      );
    } catch {
      return false;
    }
  }, "Upload the photo or use a Cloudinary image link.");

export const heroSlidesSchema = z.object({
  productIds: z
    .array(z.string().min(1))
    .max(HERO_SLIDE_LIMIT, `Choose up to ${HERO_SLIDE_LIMIT} perfumes.`)
    .refine((ids) => new Set(ids).size === ids.length, "Each perfume can appear only once."),
});

export const scentOfDaySchema = z.object({
  productId: z.string().min(1).nullable(),
});

export const gallerySchema = z.object({
  images: z.array(imageUrl).max(GALLERY_PHOTO_LIMIT, `Add up to ${GALLERY_PHOTO_LIMIT} photos.`),
});

export const newsletterSchema = z.object({
  email: z.email("Enter a valid email address.").max(120),
  consent: z.boolean().refine((value) => value, "Please agree to receive emails."),
  website: z.string().max(0).optional(),
});

export const unsubscribeSchema = z.union([
  z.object({ token: z.string().trim().min(20).max(100) }),
  z.object({ email: z.email("Enter a valid email address.").max(120) }),
]);

export const trackOrderSchema = z.object({
  orderNumber: z.string().trim().min(4, "Enter your order number.").max(40),
  email: z.email("Enter a valid email address.").max(120),
});

export const searchSuggestionSchema = z.string().trim().min(2).max(80);

export const wishlistIdsSchema = z.array(z.string().min(1).max(40)).max(60);

export type NewsletterInput = z.infer<typeof newsletterSchema>;
export type TrackOrderInput = z.infer<typeof trackOrderSchema>;
