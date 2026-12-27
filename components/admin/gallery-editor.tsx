"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { saveGallery } from "@/app/admin/(panel)/storefront/actions";
import { ImageDropzone } from "@/components/admin/image-dropzone";

export function GalleryEditor({ initialImages }: { initialImages: string[] }) {
  const [images, setImages] = useState(initialImages);
  const [pending, startTransition] = useTransition();

  function save() {
    startTransition(async () => {
      const result = await saveGallery({ images });
      if (result.ok) toast.success("Gallery saved");
      else toast.error(result.error);
    });
  }

  return (
    <div className="space-y-4">
      <ImageDropzone images={images} onChange={setImages} hint="Add up to 8 photos, then save the gallery." />
      <button
        type="button"
        onClick={save}
        disabled={pending}
        className="h-12 bg-ink px-6 text-sm text-cream disabled:opacity-50"
      >
        {pending ? "Saving" : "Save gallery"}
      </button>
    </div>
  );
}
