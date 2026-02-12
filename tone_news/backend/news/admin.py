from django.contrib import admin
from unfold.admin import ModelAdmin
from .models import ArticleSummary, GoogleTranslateConfig


@admin.register(ArticleSummary)
class ArticleSummaryAdmin(ModelAdmin):
    list_display = (
        "url",
        "language",
        "status",
    )
    fields = (
        "title",
        "url",
        "summary",
        "status",
        "task_id",
        "language",
    )
    readonly_fields = (
        "completed_at",
        "created_at",
        "updated_at",
    )


@admin.register(GoogleTranslateConfig)
class GoogleTranslateConfigAdmin(ModelAdmin):
    list_display = ("language_source", "language_target", "allowed_characters_limit")
    fields = ("language_source", "language_target", "allowed_characters_limit")
    readonly_fields = (
        "created_at",
        "updated_at",
    )
