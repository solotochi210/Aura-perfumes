import type { Metadata } from "next";
import { LegalPlaceholder } from "@/components/storefront/legal-placeholder";
import { getSiteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Delivery information",
  description: "Delivery information for Aurane orders. Policy details are marked as placeholders pending owner review.",
  alternates: { canonical: `${getSiteUrl()}/delivery` },
};

export default function DeliveryPage() {
  return (
    <LegalPlaceholder
      title="Delivery"
      description="Delivery terms for orders placed with Aurane."
      sections={[
        { heading: "Delivery areas", placeholder: "[PLACEHOLDER: Confirm delivery coverage, including Lagos and Benin City, and any other locations served.]" },
        { heading: "Fees and timing", placeholder: "[PLACEHOLDER: Add delivery fees, estimated timelines, cut-off times, and how delays are communicated.]" },
        { heading: "Address and handover", placeholder: "[PLACEHOLDER: Explain how customers should provide an accurate address and what happens if delivery cannot be completed.]" },
      ]}
    />
  );
}
