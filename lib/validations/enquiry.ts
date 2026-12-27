import { z } from "zod";

export const enquirySchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(80),
  email: z.email("Enter a valid email address."),
  phone: z
    .string()
    .trim()
    .min(8, "Enter a phone number.")
    .max(20)
    .refine((value) => value.replace(/\D/g, "").length >= 8, "Enter a valid phone number."),
  message: z.string().trim().min(10, "Write a short message.").max(2000),
  website: z.string().max(0).optional(),
});

export const enquiryIdSchema = z.object({
  id: z.string().min(1),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;
