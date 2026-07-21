import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import type { Video } from "@/types";

const key = {
  all: ["videos"] as const,
  list: (search?: string, status?: string) => ["videos", "list", search ?? "", status ?? "all"] as const,
  detail: (id: string) => ["videos", "detail", id] as const,
  usage: (id: string) => ["videos", "usage", id] as const,
};

export function useVideos(params?: { search?: string; status?: string }) {
  return useQuery({
    queryKey: key.list(params?.search, params?.status),
    queryFn: () => apiRequest<Video[]>("/api/videos", { params }),
  });
}

export function useVideo(id: string | undefined) {
  return useQuery({
    queryKey: key.detail(id ?? ""),
    queryFn: () => apiRequest<Video>(`/api/videos/${id}`),
    enabled: !!id,
  });
}

export interface VideoUsage {
  classId: string;
  classTitle: string;
  courseId: string;
  courseTitle: string;
}

export function useVideoUsage(id: string | undefined) {
  return useQuery({
    queryKey: key.usage(id ?? ""),
    queryFn: () => apiRequest<VideoUsage[]>(`/api/videos/${id}/usage`),
    enabled: !!id,
  });
}

export function useCreateVideo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<Video>) => apiRequest<Video>("/api/videos", { method: "POST", body: input }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key.all }),
  });
}

export function useUpdateVideo(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<Video>) =>
      apiRequest<Video>(`/api/videos/${id}`, { method: "PATCH", body: input }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key.all }),
  });
}
