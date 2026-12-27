import type { Metadata } from "next";
import { PolicyArticle } from "@/components/storefront/policy-article";
import { getSiteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How we collect, use, and protect customer information, including rights under the Nigeria Data Protection Act 2023.",
  alternates: { canonical: `${getSiteUrl()}/privacy` },
};

export default function PrivacyPage() {
  return (
    <PolicyArticle
      eyebrow="Policies"
      title="Privacy Policy"
      intro="How we collect and use personal information."
      sections={[
        {
          heading: "Information we collect",
          body: "Aurane collects your name, phone number, email, delivery address and order details to process orders, deliver products, provide support and meet legal duties.",
        },
        {
          heading: "Payments and sharing",
          body: "Paystack processes card payments; we do not store card details. We share only what is necessary with payment, delivery, hosting and email providers. We do not sell personal data.",
        },
        {
          heading: "Marketing",
          body: "Marketing is sent only with consent, which you may withdraw.",
        },
        {
          heading: "Retention",
          body: "Transaction records are kept for six years, and other data only as long as needed.",
        },
        {
          heading: "Your rights",
          body: "Under the Nigeria Data Protection Act 2023 you may request access, correction or deletion, object to processing, or complain to the Nigeria Data Protection Commission. Contact auraneessence@gmail.com.",
        },
      ]}
    />
  );
}
