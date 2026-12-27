import { formatNaira } from "@/lib/money";
import { saleInfo } from "@/lib/pricing";
import { cn } from "@/lib/utils";

export function ProductPrice({
  price,
  compareAtPrice,
  className,
  showSavings = true,
}: {
  price: number;
  compareAtPrice?: number | null;
  className?: string;
  showSavings?: boolean;
}) {
  const sale = saleInfo(price, compareAtPrice);
  if (!sale) return <p className={className}>{formatNaira(price)}</p>;

  return (
    <div className={cn("flex flex-wrap items-baseline gap-x-2 gap-y-1", className)}>
      <span className="text-brass">{formatNaira(price)}</span>
      <s className="text-[0.85em] text-muted">
        <span className="sr-only">Was </span>
        {formatNaira(sale.oldPrice)}
      </s>
      {showSavings ? (
        <span className="text-[11px] uppercase tracking-[0.12em] text-success">
          Save {formatNaira(sale.savings)}
          {sale.percent > 0 ? ` (${sale.percent}%)` : ""}
        </span>
      ) : null}
    </div>
  );
}
