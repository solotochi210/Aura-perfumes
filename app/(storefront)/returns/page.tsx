import type { Metadata } from "next";
import { LegalPlaceholder } from "@/components/storefront/legal-placeholder";
import { getSiteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Returns and refunds",
  description: "Aurane returns and refund information. Policy details are marked as placeholders pending owner review.",
  alternates: { canonical: `${getSiteUrl()}/returns` },
};

export default function ReturnsPage() {
  return (
    <LegalPlaceholder
      title="Returns and refunds"
      description="Information about returns, damaged orders, and payment refunds."
      sections={[
        { heading: "Eligibility", placeholder: "[PLACEHOLDER: Set the actual return window and eligible conditions for sealed perfume and skincare products.]" },
        { heading: "How to request help", placeholder: "[PLACEHOLDER: Add the contact channel and information customers should provide. Do not ask for unnecessary personal data.]" },
        { heading: "Refund handling", placeholder: "[PLACEHOLDER: State how approved refunds are processed and the expected timeline.]" },
      ]}
    />
  );
}
