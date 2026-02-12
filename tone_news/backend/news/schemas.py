from ninja import Schema
from typing import List, Optional
from datetime import datetime


class NewsArticleSchema(Schema):
    title: str
    url: str
    title_translated: Optional[str] = None
    urlmobile: Optional[str] = None
    socialimage: Optional[str] = None
    language: Optional[str] = None
    sourcecountry: Optional[str] = None
    seendate: Optional[str] = None
    domain: Optional[str] = None


class ToneBinSchema(Schema):
    bin: float
    count: int
    toparts: List[NewsArticleSchema]


class TimelinePointSchema(Schema):
    date: str  # Format: "20260203T110000Z"
    value: float


class TimelineSchema(Schema):
    date_resolution: str  # "day", "hour", "15m"
    data: List[TimelinePointSchema]


class SummaryRequestSchema(Schema):
    url: str
    title: str
    language: str


class SummaryResponseSchema(Schema):
    task_id: Optional[str]
    status: str
    summary: Optional[str]
    language: Optional[str]
    summary_id: Optional[int] = None
    error: Optional[str]


class TranslationRequestSchema(Schema):
    text: Optional[str] = None
    url: Optional[str] = None
    source_language: Optional[str] = "auto"  # auto, en, de, fr, etc.
    target_language: str = "german"


class TranslationResponseSchema(Schema):
    task_id: Optional[str] = None
    status: str
    translated_text: Optional[str] = None
    source_language: Optional[str] = None
    target_language: Optional[str] = None
    error: Optional[str] = None


class BatchTranslationRequestSchema(Schema):
    texts: List[str]
    source_language: Optional[str] = "auto"
    target_language: str = "german"
