import type { Metadata } from "next";
import { LegalPlaceholder } from "@/components/storefront/legal-placeholder";
import { getSiteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Terms of sale",
  description: "Aurane terms of sale. Terms are marked as placeholders pending owner review.",
  alternates: { canonical: `${getSiteUrl()}/terms` },
};

export default function TermsPage() {
  return (
    <LegalPlaceholder
      title="Terms of sale"
      description="Terms for browsing and purchasing from Aurane."
      sections={[
        { heading: "Products and orders", placeholder: "[PLACEHOLDER: Explain product descriptions, order acceptance, stock availability, and how pricing errors are handled.]" },
        { heading: "Payment", placeholder: "[PLACEHOLDER: Describe Paystack verification and bank-transfer confirmation. Do not describe a transfer as paid until the merchant verifies the funds.]" },
        { heading: "Liability and contact", placeholder: "[PLACEHOLDER: Add terms reviewed for applicable Nigerian consumer-protection law and the business's contact details.]" },
      ]}
    />
  );
}
