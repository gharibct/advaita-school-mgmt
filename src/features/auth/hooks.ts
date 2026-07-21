import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { useAuthStore } from "@/stores/auth-store";
import type { PublicUser } from "@/types";

interface LoginResponse {
  user: PublicUser;
  token: string;
}

export function useLogin() {
  const setSession = useAuthStore((s) => s.setSession);
  return useMutation({
    mutationFn: (input: { identifier: string; password: string; rememberMe: boolean }) =>
      apiRequest<LoginResponse>("/api/auth/login", { method: "POST", body: input }),
    onSuccess: (data, variables) => {
      setSession(data.user, data.token, variables.rememberMe);
    },
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (input: { identifier: string }) =>
      apiRequest<{ message: string }>("/api/auth/forgot-password", { method: "POST", body: input }),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (input: { currentPassword: string; newPassword: string }) =>
      apiRequest<{ message: string }>("/api/auth/change-password", { method: "POST", body: input }),
  });
}

export function useCurrentUser() {
  const token = useAuthStore((s) => s.token);
  return useQuery({
    queryKey: ["auth", "me", token],
    queryFn: () => apiRequest<{ user: PublicUser }>("/api/auth/me"),
    enabled: !!token,
  });
}
