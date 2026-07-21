"use client";

import { useEffect } from "react";
import { useUiStore } from "@/stores/ui-store";

export function FontSizeSync() {
  const fontSize = useUiStore((state) => state.fontSize);

  useEffect(() => {
    document.documentElement.dataset.fontSize = fontSize === "LARGE" ? "large" : "standard";
  }, [fontSize]);

  return null;
}
