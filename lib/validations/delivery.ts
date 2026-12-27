import { z } from "zod";
import { NIGERIAN_STATES } from "@/lib/nigeria";

export const deliveryRatesSchema = z.object({
  rates: z
    .array(
      z.object({
        state: z.enum(NIGERIAN_STATES),
        fee: z.number().int().min(0).max(2_000_000_000),
      }),
    )
    .length(NIGERIAN_STATES.length),
});

export type DeliveryRatesInput = z.infer<typeof deliveryRatesSchema>;
