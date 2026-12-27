import type { Metadata } from "next";
import { PolicyArticle } from "@/components/storefront/policy-article";
import { getSiteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Delivery policy",
  description: "When orders are processed, estimated delivery times in Nigeria, and how fees and delays are handled.",
  alternates: { canonical: `${getSiteUrl()}/delivery` },
};

export default function DeliveryPage() {
  return (
    <PolicyArticle
      eyebrow="Policies"
      title="Delivery Policy"
      intro="How and when orders are prepared and delivered."
      sections={[
        {
          heading: "Processing",
          body: "Orders are processed after payment is verified.",
        },
        {
          heading: "Estimated times",
          body: "Estimated delivery is 1 to 3 business days in Lagos and Benin City, and 2 to 7 business days elsewhere in Nigeria.",
        },
        {
          heading: "Fees and delays",
          body: "Fees are shown at checkout. We will tell you about any delay.",
        },
      ]}
    />
  );
}
