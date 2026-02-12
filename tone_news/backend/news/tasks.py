import hashlib
import trafilatura
from celery import shared_task
from django.db import transaction
from django.utils import timezone
from django.core.cache import cache
from .services.distilbart_summarizer import DistilBARTSummarizer
from django.conf import settings


from .models import ArticleSummary
from .utils import get_verbose_language, google_translate
from langdetect import detect as detect_language


@shared_task(bind=True, max_retries=3)
def summarize_article(self, url, title, language):
    try:
        downloaded = trafilatura.fetch_url(url)
        content = trafilatura.extract(downloaded)

        if not content:
            ArticleSummary.objects.filter(
                url=url, language=language, task_id=self.request.id
            ).update(status="failed")
            return {"error": "Could not extract content", "url": url}

        content_language = get_verbose_language(detect_language(content))
        if content_language != "english":
            english_content = google_translate(content, "auto", "english")
        else:
            english_content = content

        summarizer = DistilBARTSummarizer()
        config = settings.DISTILBART_CONFIG

        result = summarizer.summarize(
            english_content,
            max_length=config.get("max_summary_length", 130),
            min_length=config.get("min_summary_length", 50),
        )

        if result["status"] == "success":
            english_summary = result["summary"]
            target_language = get_verbose_language(language)
            if target_language != "english":
                final_summary = google_translate(
                    english_summary, "english", target_language
                )

            with transaction.atomic():
                article_summary = ArticleSummary.objects.select_for_update().get(
                    url=url,
                    language=language,
                    task_id=self.request.id,  # Ensure we're updating the correct task
                )
                article_summary.summary = final_summary
                article_summary.status = "completed"
                article_summary.completed_at = timezone.now()
                article_summary.save()

            return {
                "task_id": self.request.id,
                "summary": final_summary,
                "status": "completed",
                "language": language,
                "summary_id": article_summary.id,
            }
        else:
            ArticleSummary.objects.filter(
                url=url, language=language, task_id=self.request.id
            ).update(status="failed")
            return {
                "error": f"Failed with status {result.get("error", "Summarization with Distilbert failed")}",
            }

    except Exception as e:
        ArticleSummary.objects.filter(
            url=url, language=language, task_id=self.request.id
        ).update(status="failed")
        return {"error": str(e), "url": url}


@shared_task(bind=True, max_retries=3)
def translate_text(self, text, url, src_lang="auto", tgt_lang="english"):
    try:
        if url:
            downloaded = trafilatura.fetch_url(url)
            text = trafilatura.extract(downloaded)
            to_hash = url
        else:
            to_hash = text

        cache_key = f"translation:{hashlib.md5(to_hash.encode()).hexdigest()}:{src_lang}:{tgt_lang}"
        if cached := cache.get(cache_key):
            if cached.get("status") == "completed":
                return {**cached, "cached": True}
            elif cached.get("task_id") != self.request.id:
                self.retry(countdown=2)
                return {"status": "processing_by_other", "task_id": self.request.id}

        cache.set(cache_key, {"status": "processing", "task_id": self.request.id}, 300)

        translation = google_translate(text, src_lang=src_lang, tgt_lang=tgt_lang)
        result = {
            "translated_text": translation,
            "status": "completed",
            "source_language": src_lang,
            "target_language": tgt_lang,
        }
        cache.set(cache_key, result, 3600)
        return {**result, "cached": False}

    except Exception as e:
        cache.delete(
            f"translation:{hashlib.md5(text.encode()).hexdigest()}:{src_lang}:{tgt_lang}"
        )
        return {
            "error": str(e),
            "status": "failed",
            "source_language": src_lang,
            "target_language": tgt_lang,
        }
