import Image from "next/image";

export function ProductMedia({
  src,
  alt,
  preload = false,
  sizes,
  zoom = false,
}: {
  src: string | null;
  alt: string;
  preload?: boolean;
  sizes: string;
  zoom?: boolean;
}) {
  if (!src) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_top,#f8f1e6,#e7dccb_72%)]">
        <span className="font-serif text-6xl leading-none text-ink/80">A</span>
        <span className="mt-4 text-[10px] uppercase tracking-[0.42em] text-brass-deep">Aurane</span>
      </div>
    );
  }

  let optimize = false;
  try {
    const url = new URL(src);
    optimize =
      url.protocol === "https:" &&
      (url.hostname === "res.cloudinary.com" || url.hostname === "dodptt9f4zk9h.cloudfront.net");
  } catch {
    optimize = false;
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      preload={preload}
      fetchPriority={preload ? "high" : "auto"}
      sizes={sizes}
      quality={75}
      unoptimized={!optimize}
      className={zoom ? "object-cover transition duration-700 ease-out group-hover:scale-[1.04]" : "object-cover"}
    />
  );
}
