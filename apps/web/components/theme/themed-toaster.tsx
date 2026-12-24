"use client";

import { Toaster } from "sonner";
import { useTheme } from "@/components/theme/theme-provider";

// The pop-up messages follow the chosen theme too.
export function ThemedToaster() {
  const { theme } = useTheme();
  return <Toaster position="top-center" richColors theme={theme} />;
}
