import { z } from "zod";
import { NIGERIAN_STATES } from "@/lib/nigeria";

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "Enter your name.").max(80),
  customerPhone: z
    .string()
    .trim()
    .min(8, "Enter a phone number.")
    .max(20)
    .refine((value) => value.replace(/\D/g, "").length >= 8, "Enter a valid phone number."),
  customerEmail: z.email("Enter a valid email address."),
  deliveryAddress: z.string().trim().min(8, "Enter your delivery address.").max(300),
  deliveryState: z.enum(NIGERIAN_STATES, "Choose a delivery state."),
  paymentMethod: z.enum(["PAYSTACK", "TRANSFER"]),
  giftCardCode: z.string().trim().max(40).optional(),
  checkoutKey: z.uuid(),
  quotedTotal: z.number().int().nonnegative().max(2_000_000_000),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(10),
      }),
    )
    .min(1, "Your cart is empty.")
    .max(20),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const checkoutQuoteSchema = checkoutSchema.pick({
  giftCardCode: true,
  items: true,
  deliveryState: true,
});

export type CheckoutQuoteInput = z.infer<typeof checkoutQuoteSchema>;
