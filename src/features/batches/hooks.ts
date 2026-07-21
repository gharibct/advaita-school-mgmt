import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import type { ActiveStatus, Batch } from "@/types";

const key = {
  all: ["batches"] as const,
  list: (schoolId?: string, status?: string) => ["batches", "list", schoolId ?? "all", status ?? "all"] as const,
  detail: (id: string) => ["batches", "detail", id] as const,
};

export function useBatches(params?: { schoolId?: string; status?: ActiveStatus }) {
  return useQuery({
    queryKey: key.list(params?.schoolId, params?.status),
    queryFn: () => apiRequest<Batch[]>("/api/batches", { params }),
  });
}

export function useBatch(id: string | undefined) {
  return useQuery({
    queryKey: key.detail(id ?? ""),
    queryFn: () => apiRequest<Batch>(`/api/batches/${id}`),
    enabled: !!id,
  });
}

export function useCreateBatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<Batch>) => apiRequest<Batch>("/api/batches", { method: "POST", body: input }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key.all }),
  });
}

export function useUpdateBatch(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<Batch>) =>
      apiRequest<Batch>(`/api/batches/${id}`, { method: "PATCH", body: input }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key.all }),
  });
}

export function useUpdateBatchStatus(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (status: ActiveStatus) =>
      apiRequest<Batch>(`/api/batches/${id}/status`, { method: "PATCH", body: { status } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key.all }),
  });
}
