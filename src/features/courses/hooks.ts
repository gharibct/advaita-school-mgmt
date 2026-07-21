import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import type { Class, Course } from "@/types";

const key = {
  all: ["courses"] as const,
  list: (params?: Record<string, string | undefined>) => ["courses", "list", params ?? {}] as const,
  detail: (id: string) => ["courses", "detail", id] as const,
};

export function useCourses(params?: { batchId?: string; schoolId?: string; status?: string }) {
  return useQuery({
    queryKey: key.list(params),
    queryFn: () => apiRequest<Course[]>("/api/courses", { params }),
  });
}

export function useCourse(id: string | undefined) {
  return useQuery({
    queryKey: key.detail(id ?? ""),
    queryFn: () => apiRequest<Course>(`/api/courses/${id}`),
    enabled: !!id,
  });
}

export function useCreateCourse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<Course>) => apiRequest<Course>("/api/courses", { method: "POST", body: input }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key.all }),
  });
}

export function useUpdateCourse(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<Course>) =>
      apiRequest<Course>(`/api/courses/${id}`, { method: "PATCH", body: input }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key.all }),
  });
}

export function useUpdateCourseStatus(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (status: Course["status"]) =>
      apiRequest<Course>(`/api/courses/${id}/status`, { method: "PATCH", body: { status } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key.all }),
  });
}

export function useReorderCourses() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderedIds: string[]) =>
      apiRequest<{ message: string }>("/api/courses/reorder", { method: "PATCH", body: { orderedIds } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key.all }),
  });
}

interface CourseFromVideosInput {
  batchId: string;
  title: string;
  textOrBookName?: string;
  description?: string;
  durationYears: number;
  selections: { videoId: string; title: string; sequence: number }[];
}

export function useCreateCourseFromVideos() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CourseFromVideosInput) =>
      apiRequest<{ course: Course; classes: Class[] }>("/api/courses/from-videos", {
        method: "POST",
        body: input,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: key.all });
      queryClient.invalidateQueries({ queryKey: ["classes"] });
      queryClient.invalidateQueries({ queryKey: ["videos"] });
    },
  });
}
