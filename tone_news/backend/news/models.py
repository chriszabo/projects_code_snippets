from django.db import models
from core.models import TimeStampedModel


class ArticleSummary(TimeStampedModel):
    url = models.URLField(max_length=500)
    title = models.CharField(max_length=500)
    summary = models.TextField(blank=True, null=True)
    status = models.CharField(
        max_length=20,
        choices=[
            ("pending", "Pending"),
            ("processing", "Processing"),
            ("completed", "Completed"),
            ("failed", "Failed"),
        ],
        default="pending",
    )
    task_id = models.CharField(max_length=255, blank=True, null=True)
    language = models.CharField(max_length=10, default="deu")
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["url"]),
            models.Index(fields=["status"]),
            models.Index(fields=["created_at"]),
            models.Index(fields=["language"]),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=["url", "language"], name="unique_url_language"
            )
        ]

    def __str__(self):
        return f"{self.title[:50]}... - {self.status} - {self.language}"


class GoogleTranslateConfig(TimeStampedModel):
    language_source = models.CharField(max_length=50)
    language_target = models.CharField(max_length=50)
    allowed_characters_limit = models.IntegerField(default=5000)

    class Meta:
        indexes = [
            models.Index(fields=["language_source"]),
            models.Index(fields=["language_target"]),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=["language_source", "language_target"],
                name="unique_language_source_and_target",
            )
        ]

    def set_allowed_character_limit(self, value):
        if value < 500:
            self.allowed_characters_limit = 500
        else:
            self.allowed_characters_limit = value
        self.save()
