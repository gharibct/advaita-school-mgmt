import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import type { ActiveStatus, PublicUser } from "@/types";

export type StudentWithBatch = PublicUser & {
  batchId: string | null;
  batchName: string | null;
  schoolId: string | null;
  schoolName: string | null;
};

const key = {
  all: ["students"] as const,
  list: (params?: Record<string, string | undefined>) => ["students", "list", params ?? {}] as const,
  detail: (id: string) => ["students", "detail", id] as const,
};

export function useStudents(params?: {
  schoolId?: string;
  batchId?: string;
  status?: ActiveStatus;
  search?: string;
}) {
  return useQuery({
    queryKey: key.list(params),
    queryFn: () => apiRequest<StudentWithBatch[]>("/api/students", { params }),
  });
}

export function useStudent(id: string | undefined) {
  return useQuery({
    queryKey: key.detail(id ?? ""),
    queryFn: () => apiRequest<StudentWithBatch>(`/api/students/${id}`),
    enabled: !!id,
  });
}

interface CreateStudentInput {
  fullName: string;
  email: string;
  mobileNumber: string;
  dateOfBirth?: string;
  batchId: string;
}

export function useCreateStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateStudentInput) =>
      apiRequest<StudentWithBatch>("/api/students", { method: "POST", body: input }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key.all }),
  });
}

export function useUpdateStudent(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<PublicUser>) =>
      apiRequest<StudentWithBatch>(`/api/students/${id}`, { method: "PATCH", body: input }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key.all }),
  });
}

export function useUpdateStudentStatus(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (status: ActiveStatus) =>
      apiRequest<StudentWithBatch>(`/api/students/${id}/status`, { method: "PATCH", body: { status } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key.all }),
  });
}

export function useResetStudentPassword(id: string) {
  return useMutation({
    mutationFn: () => apiRequest<{ message: string }>(`/api/students/${id}/reset-password`, { method: "POST" }),
  });
}

export function useUpdateStudentBatch(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (batchId: string) =>
      apiRequest<StudentWithBatch>(`/api/students/${id}/batch`, { method: "PATCH", body: { batchId } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key.all }),
  });
}
