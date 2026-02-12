import os
from celery import Celery
from celery.signals import worker_process_init
from news.services.distilbart_summarizer import DistilBARTSummarizer
from django.conf import settings

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "chriszabo_website.settings")

app = Celery("chriszabo_website")
app.config_from_object("django.conf:settings", namespace="CELERY")
app.autodiscover_tasks()

if hasattr(settings, "CELERY_WORKER_CONFIG"):
    for key, value in settings.CELERY_WORKER_CONFIG.items():
        setattr(app.conf, key, value)


@worker_process_init.connect
def preload_model(**kwargs):
    """Preload DistilBART model when Celery worker starts"""
    print("Preloading DistilBART model for Celery worker...")
    try:
        summarizer = DistilBARTSummarizer()
        print("DistilBART model preloaded successfully")
    except Exception as e:
        print(f"Error preloading DistilBART model: {e}")
