import type { Metadata } from "next";
import { PolicyArticle } from "@/components/storefront/policy-article";
import { getSiteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Returns and refunds",
  description: "How to report damaged or wrong items, return sealed products, and receive approved refunds.",
  alternates: { canonical: `${getSiteUrl()}/returns` },
};

export default function ReturnsPage() {
  return (
    <PolicyArticle
      eyebrow="Policies"
      title="Returns and Refunds"
      intro="Please report damaged, defective or wrong items within 48 hours of delivery, with your order number and photos, so we can act quickly."
      sections={[
        {
          heading: "Damaged, defective or wrong items",
          body: "Please report damaged, defective or wrong items within 48 hours of delivery, with your order number and photos, so we can act quickly.",
        },
        {
          heading: "Change of mind",
          body: "Unopened, sealed items may be returned within 7 days; return delivery is paid by the customer for change of mind. Aurane pays it for our errors or defects.",
        },
        {
          heading: "Refunds",
          body: "Approved refunds are made within 7 business days. These terms do not limit your statutory rights.",
        },
      ]}
    />
  );
}
