import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { newsApi } from "../api/client";
import {
  type NewsFilters,
  type SummaryRequest,
  type TranslationRequest,
} from "../types";

export function useNews(filters: NewsFilters = {}) {
  return useQuery({
    queryKey: ["news", "tone", filters],
    queryFn: () =>
      newsApi.getToneNews({
        ...filters,
        start_datetime: filters.start_datetime
          ? new Date(filters.start_datetime)
          : undefined,
        end_datetime: filters.end_datetime
          ? new Date(filters.end_datetime)
          : undefined,
      }),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useToneChart(filters: NewsFilters = {}) {
  return useQuery({
    queryKey: ["news", "tone-chart", filters],
    queryFn: () =>
      newsApi.getToneChart({
        ...filters,
        start_datetime: filters.start_datetime
          ? new Date(filters.start_datetime)
          : undefined,
        end_datetime: filters.end_datetime
          ? new Date(filters.end_datetime)
          : undefined,
      }),
    staleTime: 1000 * 60 * 5,
  });
}

export function useToneTimeline(keywords: string) {
  return useQuery({
    queryKey: ["news", "timeline", keywords],
    queryFn: () => newsApi.getToneTimeline({ keywords }),
    enabled: !!keywords,
    staleTime: 1000 * 60 * 5,
  });
}

export function useSummary() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: SummaryRequest) => newsApi.requestSummary(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["news"] });
    },
  });
}

export function useTranslation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: TranslationRequest) =>
      newsApi.requestTranslation(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["news"] });
    },
  });
}

export function useSummaryStatus(url: string, language: string) {
  return useQuery({
    queryKey: ["news", "summary", url, language],
    queryFn: () => newsApi.getSummaryStatus(url, language),
    enabled: !!url && !!language,
    refetchInterval: (query) => {
      return query.state.data?.status === "processing" ? 2000 : false;
    },
  });
}

export function useTranslationStatusByText(
  text: string,
  source_language: string = "auto",
  target_language: string = "german",
  enabled: boolean = true,
) {
  return useQuery({
    queryKey: [
      "news",
      "translation",
      "text",
      text,
      source_language,
      target_language,
    ],
    queryFn: () =>
      newsApi.getTranslationStatus(text, source_language, target_language),
    enabled: enabled && !!text,
    refetchInterval: (query) => {
      return query.state.data?.status === "processing" ? 2000 : false;
    },
  });
}

export function useTranslationStatusByUrl(
  url: string,
  source_language: string = "auto",
  target_language: string = "german",
  enabled: boolean = true,
) {
  return useQuery({
    queryKey: [
      "news",
      "translation",
      "url",
      url,
      source_language,
      target_language,
    ],
    queryFn: () =>
      newsApi.getTranslationStatus(
        undefined,
        source_language,
        target_language,
        url,
      ),
    enabled: enabled && !!url,
    refetchInterval: (query) => {
      return query.state.data?.status === "processing" ? 2000 : false;
    },
  });
}

export function useBatchTranslation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (titles: string[]) => {
      // No batch translation for now, but we will use separate calls for the time being
      const promises = titles.map((title) =>
        newsApi.requestTranslation({
          text: title,
          source_language: "auto",
          target_language: "german",
        }),
      );
      return Promise.all(promises);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["news"] });
    },
  });
}
