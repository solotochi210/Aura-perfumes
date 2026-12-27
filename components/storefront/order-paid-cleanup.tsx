"use client";

import { useEffect } from "react";
import { useCart } from "@/store/cart";

export function OrderPaidCleanup() {
  const clear = useCart((state) => state.clear);

  useEffect(() => {
    clear();
    window.sessionStorage.removeItem("aurane-checkout-key");
  }, [clear]);

  return null;
}
