from news.api import news_router
from ninja import NinjaAPI


api = NinjaAPI(
    title="chriszabo API",
    description="Liefert alle Daten, die diese Webseite konsumiert.",
    version="1.0.0",
    docs_url="/docs",
    openapi_url="/openapi.json",
)


api.add_router("/news/", news_router)
