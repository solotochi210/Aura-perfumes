export type ReceiptItem = {
  name: string;
  sizeMl: number;
  quantity: number;
};

export function perfumeReceiptName(item: Pick<ReceiptItem, "name" | "sizeMl">) {
  const name = item.name.trim();
  if (item.sizeMl <= 0) return name;
  const sizePattern = new RegExp(`${item.sizeMl}\\s*ml`, "i");
  return sizePattern.test(name) ? name : `${name} · ${item.sizeMl}ml`;
}

export function perfumeReceiptNames(items: Pick<ReceiptItem, "name" | "sizeMl">[]) {
  return items.map((item) => perfumeReceiptName(item));
}

export function perfumeReceiptSummary(items: Pick<ReceiptItem, "name" | "sizeMl">[]) {
  return perfumeReceiptNames(items).join(", ");
}
