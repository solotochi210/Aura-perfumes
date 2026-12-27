import type { Metadata } from "next";
import { LegalPlaceholder } from "@/components/storefront/legal-placeholder";
import { getSiteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Privacy notice",
  description: "Aurane privacy notice and personal-data practices. Details are marked as placeholders pending owner review.",
  alternates: { canonical: `${getSiteUrl()}/privacy` },
};

export default function PrivacyPage() {
  return (
    <LegalPlaceholder
      title="Privacy notice"
      description="How Aurane collects and uses customer information."
      sections={[
        { heading: "Information collected", placeholder: "[PLACEHOLDER: Confirm the purposes and lawful basis for collecting name, phone number, email, delivery address, and order records under the Nigeria Data Protection Act.]" },
        { heading: "Use and sharing", placeholder: "[PLACEHOLDER: Identify payment, delivery, hosting, and email providers that receive data, and what each receives.]" },
        { heading: "Retention and rights", placeholder: "[PLACEHOLDER: Add retention periods, contact details for privacy requests, and the process for exercising applicable data-subject rights.]" },
      ]}
    />
  );
}
