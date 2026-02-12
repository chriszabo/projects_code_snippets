import axios from "axios";
import {
  type NewsArticle,
  type ToneBin,
  type TimelineData,
  type SummaryRequest,
  type SummaryResponse,
  type TranslationRequest,
  type TranslationResponse,
} from "../types";

const api = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL + "/api" || "/api",
});

export const newsApi = {
  getToneNews: async (params: {
    keywords?: string;
    tone?: number;
    is_tone_absolute?: boolean;
    tone_operator?: string;
    source_country?: string;
    source_language?: string;
    start_datetime?: Date;
    end_datetime?: Date;
    max_records?: number;
  }): Promise<NewsArticle[]> => {
    const { data } = await api.get("/news/tone", { params });
    return data;
  },

  getToneChart: async (params: {
    keywords?: string;
    tone?: number;
    is_tone_absolute?: boolean;
    tone_operator?: string;
    source_country?: string;
    source_language?: string;
    start_datetime?: Date;
    end_datetime?: Date;
  }): Promise<ToneBin[]> => {
    const { data } = await api.get("/news/tone-chart", { params });
    return data;
  },

  getToneTimeline: async (params: {
    keywords: string;
    start_datetime?: Date;
    end_datetime?: Date;
  }): Promise<TimelineData> => {
    const { data } = await api.get("/news/tone-timeline", { params });
    return data;
  },

  requestSummary: async (payload: SummaryRequest): Promise<SummaryResponse> => {
    const { data } = await api.post("/news/summarize", payload);
    return data;
  },

  getSummaryStatus: async (
    url: string,
    language: string,
  ): Promise<SummaryResponse> => {
    const { data } = await api.get("/news/summary/status", {
      params: { url, language },
    });
    return data;
  },

  requestTranslation: async (
    payload: TranslationRequest,
  ): Promise<TranslationResponse> => {
    const { data } = await api.post("/news/translate", payload);
    return data;
  },

  getTranslationStatus: async (
    text?: string,
    source_language: string = "auto",
    target_language: string = "german",
    url?: string,
  ): Promise<TranslationResponse> => {
    const params: any = { source_language, target_language };

    if (text) {
      params.text = text;
    }

    if (url) {
      params.url = url;
    }

    const { data } = await api.get("/news/translate/status", { params });
    return data;
  },
};
