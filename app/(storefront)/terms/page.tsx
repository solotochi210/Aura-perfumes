import type { Metadata } from "next";
import { PolicyArticle } from "@/components/storefront/policy-article";
import { getSiteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Terms of sale",
  description: "Terms for ordering, pricing in naira, payment verification, and consumer rights in Nigeria.",
  alternates: { canonical: `${getSiteUrl()}/terms` },
};

export default function TermsPage() {
  return (
    <PolicyArticle
      eyebrow="Policies"
      title="Terms of Sale"
      intro="By ordering you confirm your details are accurate."
      sections={[
        {
          heading: "Prices and delivery",
          body: "Prices are in naira; delivery fees are shown before payment.",
        },
        {
          heading: "When an order is accepted",
          body: "Orders are accepted once payment is verified. Bank transfers require confirmation by Aurane.",
        },
        {
          heading: "Unavailable items",
          body: "If an item is unavailable after payment, you will be offered a replacement or a full refund.",
        },
        {
          heading: "Governing law",
          body: "Nigerian law applies. Nothing here limits your rights under the Federal Competition and Consumer Protection Act 2018.",
        },
      ]}
    />
  );
}
