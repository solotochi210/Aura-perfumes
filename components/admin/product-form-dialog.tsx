"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  CATEGORIES,
  GENDER_LABELS,
  GENDERS,
  SCENT_FAMILY_SUGGESTIONS,
  STOCK_LABELS,
  STOCK_STATUSES,
  type Gender,
  type StockStatus,
} from "@/lib/constants";
import { koboToNaira } from "@/lib/money";
import { saleInfo } from "@/lib/pricing";
import { productFormSchema, type ProductFormInput } from "@/lib/validations/product";
import { createProduct, updateProduct } from "@/app/admin/(panel)/products/actions";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ImageDropzone } from "@/components/admin/image-dropzone";

export type EditableProduct = {
  id: string;
  name: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  gender: Gender | null;
  scentFamily: string;
  costPrice: number;
  stockStatus: StockStatus;
  stockQty: number;
  color: string;
  texture: string;
  images: string[];
  category: string;
  sizeMl: number;
  featured: boolean;
  history?: string[];
};

export function ProductFormDialog({
  open,
  onOpenChange,
  product,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: EditableProduct | null;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <ProductForm
          key={product?.id ?? "new"}
          product={product}
          onDone={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function ProductForm({
  product,
  onDone,
}: {
  product: EditableProduct | null;
  onDone: () => void;
}) {
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const sale = product ? saleInfo(product.price, product.compareAtPrice) : null;
  const form = useForm<ProductFormInput>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: product?.name ?? "",
      description: product?.description ?? "",
      priceNaira: product ? koboToNaira(sale ? sale.oldPrice : product.price) : 0,
      salePriceNaira: product && sale ? koboToNaira(product.price) : 0,
      gender: product?.gender ?? "",
      scentFamily: product?.scentFamily ?? "",
      costPriceNaira: product ? koboToNaira(product.costPrice) : 0,
          stockStatus: product?.stockStatus ?? "IN_STOCK",
          stockQty: product?.stockQty ?? 10,
          color: product?.color ?? "",
          texture: product?.texture ?? "",
          images: product?.images ?? [],
      category: product?.category ?? CATEGORIES[0],
      sizeMl: product?.sizeMl ?? 50,
      featured: product?.featured ?? false,
    },
  });
  const stockStatus = useWatch({ control: form.control, name: "stockStatus" });

  async function onSubmit(values: ProductFormInput) {
    if (values.salePriceNaira && values.salePriceNaira >= values.priceNaira) {
      form.setError("salePriceNaira", { message: "Sale price must be lower than the regular price." });
      return;
    }
    const payload = { ...values, images };
    const result = product
      ? await updateProduct({ ...payload, id: product.id })
      : await createProduct(payload);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(product ? "Perfume updated" : "Perfume added");
    onDone();
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <DialogHeader>
        <DialogTitle>{product ? "Edit perfume" : "Add perfume"}</DialogTitle>
      </DialogHeader>
      <Field label="Name" error={form.formState.errors.name?.message}>
        <Input {...form.register("name")} />
      </Field>
      <Field label="Description" error={form.formState.errors.description?.message}>
        <Textarea {...form.register("description")} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Regular price (₦)" error={form.formState.errors.priceNaira?.message}>
          <Input type="number" step="1" {...form.register("priceNaira", { valueAsNumber: true })} />
        </Field>
        <Field label="Sale price (₦)" error={form.formState.errors.salePriceNaira?.message}>
          <Input
            type="number"
            step="1"
            min="0"
            placeholder="Leave 0 for no sale"
            {...form.register("salePriceNaira", {
              setValueAs: (value) => (value === "" || value === null || value === undefined ? 0 : Number(value)),
            })}
          />
          <span className="mt-1 block text-[11px] text-muted">Leave 0 or blank when there is no sale.</span>
        </Field>
        <Field label="Cost price (₦)" error={form.formState.errors.costPriceNaira?.message}>
          <Input type="number" step="1" {...form.register("costPriceNaira", { valueAsNumber: true })} />
        </Field>
        <Field label="Category" error={form.formState.errors.category?.message}>
          <Input list="categories" {...form.register("category")} />
          <datalist id="categories">
            {CATEGORIES.map((category) => (
              <option key={category} value={category} />
            ))}
          </datalist>
        </Field>
        <Field label="Size (ml)" error={form.formState.errors.sizeMl?.message}>
          <Input type="number" {...form.register("sizeMl", { valueAsNumber: true })} />
        </Field>
        <Field label="Gender" error={form.formState.errors.gender?.message}>
          <select
            {...form.register("gender")}
            className="h-12 w-full border border-line bg-paper px-3 text-sm text-ink outline-none focus:border-brass"
          >
            <option value="">Not set</option>
            {GENDERS.map((gender) => (
              <option key={gender} value={gender}>
                {GENDER_LABELS[gender]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Scent family" error={form.formState.errors.scentFamily?.message}>
          <Input list="scent-families" placeholder="Not set" {...form.register("scentFamily")} />
          <datalist id="scent-families">
            {SCENT_FAMILY_SUGGESTIONS.map((family) => (
              <option key={family} value={family} />
            ))}
          </datalist>
        </Field>
        <Field label="Colour" error={form.formState.errors.color?.message}>
          <Input {...form.register("color")} placeholder="Optional" />
        </Field>
        <Field label="Texture" error={form.formState.errors.texture?.message}>
          <Input {...form.register("texture")} placeholder="Optional, such as oil or spray" />
        </Field>
        <Field label="Stock on hand" error={form.formState.errors.stockQty?.message}>
          <Input type="number" {...form.register("stockQty", { valueAsNumber: true })} />
        </Field>
      </div>
      <Field label="Stock" error={form.formState.errors.stockStatus?.message}>
        <Select
          value={stockStatus}
          onValueChange={(value) =>
            form.setValue("stockStatus", value as ProductFormInput["stockStatus"], {
              shouldValidate: true,
            })
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STOCK_STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {STOCK_LABELS[status]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" {...form.register("featured")} />
        Feature on the homepage
      </label>
      <ImageDropzone images={images} onChange={setImages} productId={product?.id} />
      {form.formState.errors.images ? (
        <p className="text-xs text-danger">{form.formState.errors.images.message}</p>
      ) : null}
      <button
        type="submit"
        disabled={form.formState.isSubmitting}
        className="h-12 w-full bg-ink text-sm text-cream disabled:opacity-50"
      >
        {form.formState.isSubmitting ? "Saving" : "Save perfume"}
      </button>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <Label>{label}</Label>
      <div className="mt-2">{children}</div>
      {error ? <p className="mt-1 text-xs text-danger">{error}</p> : null}
    </label>
  );
}
