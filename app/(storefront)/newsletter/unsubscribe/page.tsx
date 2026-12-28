import type { Metadata } from "next";
import { UnsubscribeForm } from "@/components/storefront/unsubscribe-form";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Unsubscribe",
  description: "Stop receiving the Aurane newsletter.",
  path: "/newsletter/unsubscribe",
  noIndex: true,
});

export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const { token } = await searchParams;
  const value = typeof token === "string" && token.length >= 20 && token.length <= 100 ? token : undefined;
  return (
    <div className="mx-auto max-w-xl px-4 py-14 sm:py-20">
      <p className="text-xs uppercase tracking-[0.28em] text-brass-deep">Newsletter</p>
      <h1 className="mt-3 mb-8 font-serif text-5xl">Unsubscribe</h1>
      <UnsubscribeForm token={value} />
    </div>
  );
}
