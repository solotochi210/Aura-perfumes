import type { Metadata } from "next";
import { getSiteUrl } from "@/lib/utils";

export function pageMetadata({
  title,
  description,
  path,
  noIndex = false,
}: {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
}): Metadata {
  const url = `${getSiteUrl()}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: "Aurane",
      locale: "en_NG",
      title: `${title} · Aurane`,
      description,
      url,
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Aurane" }],
    },
    twitter: { card: "summary_large_image", title: `${title} · Aurane`, description },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}
