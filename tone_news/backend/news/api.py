import requests
import hashlib
from typing import List, Optional
from datetime import datetime

from django.db import transaction
from django.core.cache import cache
from news.tasks import summarize_article, translate_text
from ninja import Router
from ninja.errors import HttpError

from .models import ArticleSummary
from .schemas import (
    NewsArticleSchema,
    SummaryRequestSchema,
    SummaryResponseSchema,
    TimelineSchema,
    ToneBinSchema,
    TranslationRequestSchema,
    TranslationResponseSchema,
)
from .utils import (
    build_gdelt_query,
    translate_article_titles,
    get_domains_for_articles,
    filter_similar_articles_fuzzy,
    make_request_with_retry,
    format_datetime,
    get_verbose_language,
)

news_router = Router()

GDELT_DOC_API_URL = "https://api.gdeltproject.org/api/v2/doc/doc"


@news_router.get("/tone", response=List[NewsArticleSchema], tags=["Nachrichten"])
def get_tone_news(
    request,
    keywords: str = None,
    tone: int = None,
    is_tone_absolute: bool = False,
    tone_operator: str = ">",
    source_country: str = None,
    source_language: str = None,
    max_records: int = 12,
    start_datetime: datetime = None,
    end_datetime: datetime = None,
):
    query = build_gdelt_query(
        keywords=keywords,
        tone=tone,
        is_tone_absolute=is_tone_absolute,
        tone_operator=tone_operator,
        source_country=source_country,
        source_language=source_language,
    )

    if max_records < 1:
        number_records = 1
    elif max_records > 250:
        number_records = 250
    else:
        number_records = max_records

    params = {
        "query": query,
        "mode": "artlist",
        "format": "json",
        "maxrecords": number_records,  # 250 max
        "sort": "hybridrel",
    }

    if start_datetime is not None:
        params["startdatetime"] = format_datetime(start_datetime)

    # if end_datetime is not None:
    #     params["enddatetime"] = format_datetime(end_datetime)

    try:
        response = make_request_with_retry(
            url=GDELT_DOC_API_URL,
            params=params,
            max_retries=2,
            delay_seconds=5,
            timeout_seconds=45,
        )

        data = response.json()
        articles = data.get("articles", [])
        articles = filter_similar_articles_fuzzy(articles)
        return articles

    except requests.JSONDecodeError as e:
        print(response.text)
        raise HttpError(
            500,
            f"Invalid JSON response from GDELT API: {str(e)} {response.text} {params} Startdatetime: {start_datetime}",
        )
    except Exception as e:
        print(str(e))
        raise HttpError(500, f"Unexpected server error, please try again later.")


@news_router.get("/tone-chart", response=List[ToneBinSchema], tags=["Nachrichten"])
def get_tone_chart(
    request,
    keywords: str = None,
    tone: int = None,
    is_tone_absolute: bool = False,
    tone_operator: str = ">",
    source_country: str = None,
    source_language: str = None,
    start_datetime: datetime = None,
    end_datetime: datetime = None,
):
    query = build_gdelt_query(
        keywords=keywords,
        tone=tone,
        is_tone_absolute=is_tone_absolute,
        tone_operator=tone_operator,
        source_country=source_country,
        source_language=source_language,
    )
    params = {"query": query, "mode": "tonechart", "format": "json"}

    if start_datetime is not None:
        params["startdatetime"] = format_datetime(start_datetime)

    # if end_datetime is not None:
    #     params["enddatetime"] = format_datetime(end_datetime)

    try:

        response = make_request_with_retry(
            url=GDELT_DOC_API_URL,
            params=params,
            max_retries=2,
            delay_seconds=5,
            timeout_seconds=45,
        )

        data = response.json()
        tonechart = data.get("tonechart", [])
        articles = []
        for bin in tonechart:
            bin["toparts"] = filter_similar_articles_fuzzy(bin["toparts"])
            articles.extend(bin["toparts"])

        get_domains_for_articles(articles)

        # GDELT liefert hier eine Liste von Bins (Intervallen)
        # Format: {"tonechart": [{"bin": -10, "count": 150, "toparts": [{"url": "url123", "title": "title123"}, ...]}, ...]}
        return tonechart
    except requests.JSONDecodeError as e:
        raise HttpError(500, f"Invalid JSON response from GDELT API: {str(e)}")
    except Exception as e:
        print(str(e))
        raise HttpError(500, f"Unexpected server error, please try again later.")


@news_router.get("/tone-timeline", response=TimelineSchema, tags=["Nachrichten"])
def get_tone_timeline(
    request,
    keywords: str,
    start_datetime: datetime = None,
    end_datetime: datetime = None,
):
    query = build_gdelt_query(keywords=keywords)
    params = {"query": query, "mode": "timelinetone", "format": "json"}

    if start_datetime is not None:
        params["startdatetime"] = format_datetime(start_datetime)

    # if end_datetime is not None:
    #     params["enddatetime"] = format_datetime(end_datetime)
    try:
        response = make_request_with_retry(
            url=GDELT_DOC_API_URL,
            params=params,
            max_retries=2,
            delay_seconds=5,
            timeout_seconds=45,
        )

        data = response.json()
        date_resolution = data.get("query_details", {}).get("date_resolution")
        timeline_data = data.get("timeline", [{}])[0].get("data", [])

        return {
            "date_resolution": date_resolution,
            "data": timeline_data,
        }

    except requests.JSONDecodeError as e:
        raise HttpError(500, f"Invalid JSON response from GDELT API: {str(e)}")
    except Exception as e:
        print(str(e))
        raise HttpError(500, f"Unexpected server error, please try again later.")


@news_router.post(
    "/summarize", response=SummaryResponseSchema, tags=["Zusammenfassungen"]
)
def request_summary(request, data: SummaryRequestSchema):
    with transaction.atomic():
        try:
            article_summary = ArticleSummary.objects.select_for_update().get(
                url=data.url, language=data.language
            )

            if article_summary.status == "completed" and article_summary.summary:
                return {
                    "task_id": article_summary.task_id,
                    "status": article_summary.status,
                    "summary": article_summary.summary,
                    "language": article_summary.language,
                    "summary_id": article_summary.id,
                    "error": None,
                }

            if article_summary.status == "processing":
                return {
                    "task_id": article_summary.task_id,
                    "status": article_summary.status,
                    "summary": None,
                    "language": article_summary.language,
                    "summary_id": article_summary.id,
                    "error": None,
                }

            # If failed or pending, update and restart
            article_summary.status = "processing"
            article_summary.title = data.title  # Update title in case it changed
            article_summary.save()

            task = summarize_article.delay(data.url, data.title, data.language)

            # Update task_id
            article_summary.task_id = task.id
            article_summary.save()

            return {
                "task_id": task.id,
                "status": "processing",
                "summary": None,
                "language": data.language,
                "summary_id": article_summary.id,
                "error": None,
            }

        except ArticleSummary.DoesNotExist:
            article_summary = ArticleSummary.objects.create(
                url=data.url,
                title=data.title,
                language=data.language,
                status="processing",
                task_id=None,
            )

            task = summarize_article.delay(data.url, data.title, data.language)

            article_summary.task_id = task.id
            article_summary.save()

            return {
                "task_id": task.id,
                "status": "processing",
                "summary": None,
                "language": data.language,
                "error": None,
            }


@news_router.get(
    "/summary/status", response=SummaryResponseSchema, tags=["Zusammenfassungen"]
)
def get_summary_status(request, url: str, language: str):
    try:
        article_summary = ArticleSummary.objects.get(url=url, language=language)

        return {
            "task_id": article_summary.task_id,
            "status": article_summary.status,
            "summary": article_summary.summary,
            "language": article_summary.language,
            "summary_id": article_summary.id,
            "error": (
                None
                if article_summary.status == "completed"
                else "Processing or failed"
            ),
        }
    except ArticleSummary.DoesNotExist:
        return {
            "task_id": None,
            "status": "not_found",
            "summary": None,
            "language": None,
            "error": "No summary requested for this URL",
        }


@news_router.post(
    "/translate", response=TranslationResponseSchema, tags=["Übersetzungen"]
)
def request_translation(request, data: TranslationRequestSchema):
    to_hash = data.url if data.url else data.text
    text_hash = hashlib.md5(to_hash.encode("utf-8")).hexdigest()
    source_language_verbose = get_verbose_language(data.source_language)
    target_language_verbose = get_verbose_language(data.target_language)
    cache_key = (
        f"translation:{text_hash}:{source_language_verbose}:{target_language_verbose}"
    )

    cached = cache.get(cache_key)

    if cached:
        if cached.get("status") == "completed":
            return {
                "task_id": None,
                "status": "completed",
                "translated_text": cached.get("translated_text"),
                "source_language": source_language_verbose,
                "target_language": target_language_verbose,
                "error": None,
            }
        elif cached.get("status") == "processing":
            return {
                "task_id": cached.get("task_id"),
                "status": "processing",
                "translated_text": None,
                "source_language": source_language_verbose,
                "target_language": target_language_verbose,
                "error": None,
            }

    task = translate_text.delay(
        data.text, data.url, source_language_verbose, target_language_verbose
    )

    cache.set(cache_key, {"status": "processing", "task_id": task.id}, 300)

    return {
        "task_id": task.id,
        "status": "processing",
        "translated_text": None,
        "source_language": source_language_verbose,
        "target_language": target_language_verbose,
        "error": None,
    }


@news_router.get(
    "/translate/status", response=TranslationResponseSchema, tags=["Übersetzungen"]
)
def get_translation_status(
    request,
    text: Optional[str] = None,
    url: Optional[str] = None,
    source_language: str = "auto",
    target_language: str = "german",
):
    if not text and not url:
        raise HttpError(400, "Either text or url must be provided")

    to_hash = url if url else text
    text_hash = hashlib.md5(to_hash.encode("utf-8")).hexdigest()
    source_language_verbose = get_verbose_language(source_language)
    target_language_verbose = get_verbose_language(target_language)
    cache_key = (
        f"translation:{text_hash}:{source_language_verbose}:{target_language_verbose}"
    )

    cached = cache.get(cache_key)

    if not cached:
        return {
            "task_id": None,
            "status": "not_found",
            "translated_text": None,
            "source_language": source_language_verbose,
            "target_language": target_language_verbose,
            "error": "No translation requested for this text and languages",
        }

    return {
        "task_id": cached.get("task_id"),
        "status": cached.get("status"),
        "translated_text": cached.get("translated_text"),
        "source_language": source_language_verbose,
        "target_language": target_language_verbose,
        "error": cached.get("error"),
    }
