"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

const NewsletterForm = dynamic(() =>
  import("@/components/storefront/newsletter-form").then((mod) => mod.NewsletterForm),
);

export function LazyNewsletterForm() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="min-h-56 sm:min-h-40">
      {visible ? <NewsletterForm /> : null}
    </div>
  );
}
