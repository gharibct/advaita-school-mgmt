import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { FontSizePreference } from "@/types";

interface UiState {
  fontSize: FontSizePreference;
  setFontSize: (size: FontSizePreference) => void;
  adminSidebarCollapsed: boolean;
  setAdminSidebarCollapsed: (collapsed: boolean) => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      fontSize: "STANDARD",
      setFontSize: (fontSize) => set({ fontSize }),
      adminSidebarCollapsed: false,
      setAdminSidebarCollapsed: (adminSidebarCollapsed) => set({ adminSidebarCollapsed }),
    }),
    {
      name: "vedanta-learning-ui",
    }
  )
);
