import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import type { Answer, Question, QuestionStatus, QuestionType, QuestionVisibility } from "@/types";

export type EnrichedQuestion = Question & {
  studentName: string;
  className: string | null;
  courseTitle: string | null;
  schoolName: string | null;
  answer: (Answer & { guruName: string }) | null;
};

const key = {
  all: ["questions"] as const,
  list: (params?: Record<string, string | undefined>) => ["questions", "list", params ?? {}] as const,
  detail: (id: string) => ["questions", "detail", id] as const,
};

export function useQuestions(params?: {
  scope?: "all" | "mine" | "public";
  type?: QuestionType;
  status?: QuestionStatus;
  visibility?: QuestionVisibility;
  classId?: string;
  schoolId?: string;
}) {
  return useQuery({
    queryKey: key.list(params),
    queryFn: () => apiRequest<EnrichedQuestion[]>("/api/questions", { params }),
  });
}

export function useQuestion(id: string | undefined) {
  return useQuery({
    queryKey: key.detail(id ?? ""),
    queryFn: () => apiRequest<EnrichedQuestion>(`/api/questions/${id}`),
    enabled: !!id,
  });
}

export function useAskQuestion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { classId?: string; questionText: string }) =>
      apiRequest<EnrichedQuestion>("/api/questions", { method: "POST", body: input }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key.all }),
  });
}

export function useUpdateQuestion(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { questionText?: string }) =>
      apiRequest<EnrichedQuestion>(`/api/questions/${id}`, { method: "PATCH", body: input }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key.all }),
  });
}

export function useDeleteQuestion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest<{ message: string }>(`/api/questions/${id}`, { method: "DELETE" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key.all }),
  });
}

export function useAnswerQuestion(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { answerText: string }) =>
      apiRequest<EnrichedQuestion>(`/api/questions/${id}/answer`, { method: "POST", body: input }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key.all }),
  });
}

export function useUpdateQuestionStatus(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (status: QuestionStatus) =>
      apiRequest<EnrichedQuestion>(`/api/questions/${id}/status`, { method: "PATCH", body: { status } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key.all }),
  });
}

export function useUpdateQuestionVisibility(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (visibility: QuestionVisibility) =>
      apiRequest<EnrichedQuestion>(`/api/questions/${id}/visibility`, { method: "PATCH", body: { visibility } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key.all }),
  });
}
