import { ImageResponse } from "next/og";
import { getProductBySlug } from "@/lib/catalog";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function ProductOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let name = "Aurane";
  let detail = "Perfume";
  try {
    const product = await getProductBySlug(slug);
    if (product) {
      name = product.name;
      detail = `${product.sizeMl > 0 ? `${product.sizeMl}ml · ` : ""}${product.category}`;
    }
  } catch (error) {
    console.error("Product Open Graph image could not load product details", error);
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          background: "#0c0b09",
          color: "#f4efe6",
          padding: "72px",
        }}
      >
        <div style={{ fontSize: 22, letterSpacing: 8, color: "#d4bc8a" }}>AURANE</div>
        <div style={{ marginTop: 20, fontSize: 80, lineHeight: 0.95 }}>{name}</div>
        <div style={{ marginTop: 16, fontSize: 28 }}>{detail}</div>
      </div>
    ),
    { ...size },
  );
}
