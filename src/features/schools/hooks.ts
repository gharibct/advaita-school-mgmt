import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import type { ActiveStatus, School } from "@/types";

const key = {
  all: ["schools"] as const,
  list: (status?: string) => ["schools", "list", status ?? "all"] as const,
  detail: (id: string) => ["schools", "detail", id] as const,
};

export function useSchools(status?: ActiveStatus) {
  return useQuery({
    queryKey: key.list(status),
    queryFn: () => apiRequest<School[]>("/api/schools", { params: { status } }),
  });
}

export function useSchool(id: string | undefined) {
  return useQuery({
    queryKey: key.detail(id ?? ""),
    queryFn: () => apiRequest<School>(`/api/schools/${id}`),
    enabled: !!id,
  });
}

export function useCreateSchool() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<School>) => apiRequest<School>("/api/schools", { method: "POST", body: input }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key.all }),
  });
}

export function useUpdateSchool(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<School>) =>
      apiRequest<School>(`/api/schools/${id}`, { method: "PATCH", body: input }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key.all }),
  });
}

export function useUpdateSchoolStatus(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (status: ActiveStatus) =>
      apiRequest<School>(`/api/schools/${id}/status`, { method: "PATCH", body: { status } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key.all }),
  });
}
