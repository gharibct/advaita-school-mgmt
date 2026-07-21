import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import type { Class, ClassProgressStatus } from "@/types";

export type ClassWithProgress = Class & { progressStatus?: ClassProgressStatus };

const key = {
  all: ["classes"] as const,
  list: (courseId: string) => ["classes", "list", courseId] as const,
  detail: (id: string) => ["classes", "detail", id] as const,
};

export function useClasses(courseId: string | undefined) {
  return useQuery({
    queryKey: key.list(courseId ?? ""),
    queryFn: () => apiRequest<ClassWithProgress[]>("/api/classes", { params: { courseId } }),
    enabled: !!courseId,
  });
}

export function useClassDetail(id: string | undefined) {
  return useQuery({
    queryKey: key.detail(id ?? ""),
    queryFn: () => apiRequest<ClassWithProgress>(`/api/classes/${id}`),
    enabled: !!id,
  });
}

export function useCreateClass() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<Class>) => apiRequest<Class>("/api/classes", { method: "POST", body: input }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key.all }),
  });
}

export function useUpdateClass(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<Class>) =>
      apiRequest<Class>(`/api/classes/${id}`, { method: "PATCH", body: input }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key.all }),
  });
}

export function useDeleteClass() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest<{ message: string }>(`/api/classes/${id}`, { method: "DELETE" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key.all }),
  });
}

export function useUpdateClassStatus(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (status: Class["status"]) =>
      apiRequest<Class>(`/api/classes/${id}/status`, { method: "PATCH", body: { status } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key.all }),
  });
}

export function useReorderClasses() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderedIds: string[]) =>
      apiRequest<{ message: string }>("/api/classes/reorder", { method: "PATCH", body: { orderedIds } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key.all }),
  });
}
