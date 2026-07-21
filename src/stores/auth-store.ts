import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { PublicUser } from "@/types";

interface AuthState {
  user: PublicUser | null;
  token: string | null;
  rememberMe: boolean;
  hasHydrated: boolean;
  setSession: (user: PublicUser, token: string, rememberMe: boolean) => void;
  clearSession: () => void;
  setHasHydrated: (value: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      rememberMe: false,
      hasHydrated: false,
      setSession: (user, token, rememberMe) => set({ user, token, rememberMe }),
      clearSession: () => set({ user: null, token: null, rememberMe: false }),
      setHasHydrated: (value) => set({ hasHydrated: value }),
    }),
    {
      name: "vedanta-learning-auth",
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
