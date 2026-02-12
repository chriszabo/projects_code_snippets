
export interface NewsArticle {
  title: string;
  title_translated?: string;
  url: string;
  urlmobile?: string;
  socialimage?: string;
  language?: string;
  sourcecountry?: string;
  seendate?: string;
  domain?: string;
}

export interface ToneBin {
  bin: number;
  count: number;
  toparts: NewsArticle[];
}

export interface TimelinePoint {
  date: string;
  value: number;
}

export interface TimelineData {
  date_resolution: string;
  data: TimelinePoint[];
}

export interface SummaryRequest {
  url: string;
  title: string;
  language: string;
}

export interface SummaryResponse {
  task_id: string | null;
  status: string;
  summary: string | null;
  language: string | null;
  summary_id?: number;
  error: string | null;
}

export interface TranslationRequest {
  text?: string;
  url?: string;
  source_language?: string;
  target_language: string;
}

export interface TranslationResponse {
  task_id: string | null;
  status: string;
  translated_text: string | null;
  source_language: string | null;
  target_language: string | null;
  error: string | null;
}

export interface NewsFilters {
  keywords?: string;
  tone?: number;
  is_tone_absolute?: boolean;
  tone_operator?: '>' | '<' | '=';
  source_country?: string;
  source_language?: string;
  start_datetime?: string;
  end_datetime?: string;
  max_records?: number;
}