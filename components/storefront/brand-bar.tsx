import Link from "next/link";

export function BrandBar({
  brands,
  active,
}: {
  brands: string[];
  active?: string;
}) {
  const chip = (selected: boolean) =>
    `inline-flex h-11 shrink-0 items-center whitespace-nowrap px-3 text-xs uppercase tracking-[0.14em] sm:px-4 ${
      selected ? "btn-primary " : "rounded-full border border-line bg-paper text-plum transition hover:border-primary hover:bg-blush"
    }`;

  if (brands.length === 0) return null;

  return (
    <div className="flex flex-nowrap items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <Link href="/shop" className={chip(!active)}>
        All
      </Link>
      {brands.map((brand) => (
        <Link
          key={brand}
          href={`/shop?category=${encodeURIComponent(brand)}`}
          className={chip(active === brand)}
        >
          {brand}
        </Link>
      ))}
    </div>
  );
}
