import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import type { ActiveStatus, PublicUser } from "@/types";

export type GuruWithSchool = PublicUser & {
  schoolId: string | null;
  schoolName: string | null;
};

const key = {
  all: ["gurus"] as const,
  list: (params?: Record<string, string | undefined>) => ["gurus", "list", params ?? {}] as const,
  detail: (id: string) => ["gurus", "detail", id] as const,
};

export function useGurus(params?: { schoolId?: string; status?: ActiveStatus }) {
  return useQuery({
    queryKey: key.list(params),
    queryFn: () => apiRequest<GuruWithSchool[]>("/api/gurus", { params }),
  });
}

export function useGuru(id: string | undefined) {
  return useQuery({
    queryKey: key.detail(id ?? ""),
    queryFn: () => apiRequest<GuruWithSchool>(`/api/gurus/${id}`),
    enabled: !!id,
  });
}

interface CreateGuruInput {
  fullName: string;
  email: string;
  mobileNumber: string;
  schoolId: string;
}

export function useCreateGuru() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateGuruInput) =>
      apiRequest<GuruWithSchool>("/api/gurus", { method: "POST", body: input }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key.all }),
  });
}

export function useUpdateGuru(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<PublicUser>) =>
      apiRequest<GuruWithSchool>(`/api/gurus/${id}`, { method: "PATCH", body: input }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key.all }),
  });
}

export function useUpdateGuruStatus(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (status: ActiveStatus) =>
      apiRequest<GuruWithSchool>(`/api/gurus/${id}/status`, { method: "PATCH", body: { status } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key.all }),
  });
}

export function useUpdateGuruSchool(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (schoolId: string) =>
      apiRequest<GuruWithSchool>(`/api/gurus/${id}/school`, { method: "PATCH", body: { schoolId } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key.all }),
  });
}
