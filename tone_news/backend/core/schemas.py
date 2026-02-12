from datetime import datetime
from typing import Optional

from ninja import Schema


class MarkdownRequestSchema(Schema):
    markdown: str


class MarkdownResponseSchema(Schema):
    success: bool
    html: str
    error: Optional[str] = None


class HealthCheckSchema(Schema):
    status: str
    db: str
    timestamp: datetime
    version: str
