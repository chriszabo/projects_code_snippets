import markdown


def render_markdown_to_html(text: str) -> str:
    """
    Zentrale Funktion zum Rendern von Markdown mit einem konsistenten Set an Erweiterungen.
    """
    if not text:
        return ""

    extensions = [
        "extra",  # Umfasst Abkürzungen, Attribute, Definitionen, Fenced Code, Footnotes, Tables
        "codehilite",  # Syntax Highlighting
        "toc",  # Inhaltsverzeichnis-Unterstützung (erzeugt Anker-IDs)
        "nl2br",  # Zeilenumbrüche wie in GitHub (optional, oft intuitiver)
        "sane_lists",  # Verhindert das versehentliche Mischen von Listen-Typen
    ]

    extension_configs = {
        "codehilite": {
            "css_class": "highlight",
            "guess_lang": False,  # Verhindert falsches Highlighting bei unbekannten Sprachen
            "use_pygments": True,
        },
        "toc": {
            "baselevel": 2,  # Startet IDs bei <h2>, da <h1> meist der Seitentitel ist
        },
    }

    return markdown.markdown(
        text, extensions=extensions, extension_config=extension_configs
    )
