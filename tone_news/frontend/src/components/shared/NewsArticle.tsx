import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Globe,
  ExternalLink,
  Languages,
  FileText,
  RefreshCw,
  Flag,
  Clock,
  X,
  BookOpen,
  AlertCircle,
} from "lucide-react";
import {
  useSummary,
  useTranslation,
  useSummaryStatus,
  useTranslationStatusByText,
  useTranslationStatusByUrl,
} from "../../hooks/useNews";
import { formatDate, cn, getGermanName, getGermanCountryName } from "../../lib/utils";

export function NewsArticle({ article, index }: { article: any; index: number }) {
  const [showSummary, setShowSummary] = useState(false);
  const [showTranslationModal, setShowTranslationModal] = useState(false);
  const [hasRequestedArticleTranslation, setHasRequestedArticleTranslation] = useState(false);

  const { mutate: requestSummary, isPending: isSummarizing } = useSummary();
  const { mutate: requestTranslation, isPending: isTranslating } = useTranslation();

  // Summary status
  const { data: summaryData, error: summaryError } = useSummaryStatus(
    showSummary ? article.url : "",
    "german"
  );

  // Title translation status
  const { data: titleTranslationData, error: titleError } = useTranslationStatusByText(
    article.title,
    "auto",
    "german",
    !article.title_translated // only query if not already translated
  );

  // Article translation status
  const { data: articleTranslationData, error: articleError } = useTranslationStatusByUrl(
    article.url,
    "auto",
    "german",
    hasRequestedArticleTranslation || showTranslationModal
  );

  // Auto‑open modal when translation completes
  useEffect(() => {
    if (
      hasRequestedArticleTranslation &&
      articleTranslationData?.status === "completed" &&
      articleTranslationData.translated_text
    ) {
      setShowTranslationModal(true);
    }
  }, [hasRequestedArticleTranslation, articleTranslationData]);

  const handleSummarize = () => {
    if (!showSummary) {
      setShowSummary(true);
      requestSummary({
        url: article.url,
        title: article.title,
        language: "german",
      });
    }
  };

  const handleTranslate = () => {
    if (!hasRequestedArticleTranslation) {
      setHasRequestedArticleTranslation(true);
      requestTranslation({
        url: article.url,
        source_language: "auto",
        target_language: "german",
      });
    }
  };

  const handleRetryTitleTranslation = () => {
    const { mutate: translateTitle } = useTranslation();
    translateTitle({
      text: article.title,
      source_language: "auto",
      target_language: "german",
    });
  };

  const handleRetryArticleTranslation = () => {
    setHasRequestedArticleTranslation(true);
    requestTranslation({
      url: article.url,
      source_language: "auto",
      target_language: "german",
    });
  };

  const hasCompletedArticleTranslation =
    articleTranslationData?.status === "completed" && articleTranslationData.translated_text;
  const isArticleTranslationProcessing =
    articleTranslationData?.status === "processing" || isTranslating;

  const displayTitle =
    article.title_translated ||
    (titleTranslationData?.status === "completed" ? titleTranslationData.translated_text : null) ||
    article.title;

  const isTitleTranslated =
    article.title_translated ||
    (titleTranslationData?.status === "completed" && titleTranslationData.translated_text);
  const isTitleTranslationError = titleTranslationData?.status === "error" || titleError;

  return (
    <>
      <motion.article
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: index * 0.05 }}
        className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5 sm:p-6 hover:shadow-xl transition-all duration-300 hover:border-zinc-300 dark:hover:border-zinc-700 group"
      >
        <div className="flex flex-col h-full">
          {/* Header with language and date */}
          <div className="flex justify-between items-start mb-4">
            <div className="flex flex-wrap items-center gap-2">
              {article.language && (
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs font-medium">
                  <Globe className="w-3 h-3" />
                  {getGermanName(article.language)}
                </span>
              )}
              {article.sourcecountry && (
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-medium">
                  <Flag className="w-3 h-3" />
                  {getGermanCountryName(article.sourcecountry)}
                </span>
              )}
            </div>
            {article.seendate && (
              <span className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1 shrink-0">
                <Clock className="w-3 h-3" />
                {formatDate(article.seendate)}
              </span>
            )}
          </div>

          {/* Title area */}
          <div className="mb-4 flex-1">
            <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-3 leading-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              {displayTitle}
            </h3>

            {/* Title translation status */}
            {titleTranslationData?.status === "processing" && (
              <div className="flex items-center gap-2 mb-2 text-xs text-blue-600 dark:text-blue-400">
                <RefreshCw className="w-3 h-3 animate-spin" />
                Titel wird übersetzt…
              </div>
            )}
            {isTitleTranslationError && !isTitleTranslated && (
              <div className="flex items-center gap-2 mb-2 text-xs text-amber-600 dark:text-amber-400">
                <AlertCircle className="w-3 h-3" />
                Übersetzung fehlgeschlagen
                <button
                  onClick={handleRetryTitleTranslation}
                  className="ml-1 underline hover:text-amber-700"
                >
                  Erneut versuchen
                </button>
              </div>
            )}

            {/* Original title (if translated) */}
            {isTitleTranslated && article.title !== displayTitle && (
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-1">
                  <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-700"></div>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                    Originaltitel
                  </span>
                  <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-700"></div>
                </div>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 italic">{article.title}</p>
              </div>
            )}

            {/* Domain */}
            {article.domain && (
              <div className="mt-4 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                <span className="text-sm text-zinc-600 dark:text-zinc-400 font-medium">
                  {article.domain.replace(/^www\./, "")}
                </span>
              </div>
            )}
          </div>

          {/* Summary section */}
          {showSummary && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="mt-4 p-4 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800"
            >
              <div className="flex items-center gap-2 mb-3">
                <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span className="text-sm font-semibold text-blue-700 dark:text-blue-300">
                  Zusammenfassung
                </span>
              </div>
              {isSummarizing || summaryData?.status === "processing" ? (
                <div className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Wird erstellt…
                </div>
              ) : summaryError || summaryData?.status === "error" ? (
                <div className="flex items-center gap-2 text-sm text-amber-600 dark:text-amber-400">
                  <AlertCircle className="w-4 h-4" />
                  Zusammenfassung nicht verfügbar
                  <button
                    onClick={handleSummarize}
                    className="ml-1 underline hover:text-amber-700"
                  >
                    Erneut versuchen
                  </button>
                </div>
              ) : summaryData?.status === "completed" && summaryData.summary ? (
                <p className="text-sm text-blue-800 dark:text-blue-300">{summaryData.summary}</p>
              ) : (
                <p className="text-sm text-zinc-500">Keine Zusammenfassung verfügbar.</p>
              )}
            </motion.div>
          )}

          {/* Action buttons */}
          <div className="mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleSummarize}
                  disabled={isSummarizing}
                  className={cn(
                    "inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all",
                    showSummary
                      ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md"
                      : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                  )}
                >
                  <FileText className="w-3.5 h-3.5" />
                  {showSummary ? "Zusammenfassung" : "Zusammenfassen"}
                </button>

                {hasCompletedArticleTranslation ? (
                  <button
                    onClick={() => setShowTranslationModal(true)}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-md"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Übersetzung anzeigen
                  </button>
                ) : (
                  <button
                    onClick={handleTranslate}
                    disabled={isArticleTranslationProcessing}
                    className={cn(
                      "inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all",
                      isArticleTranslationProcessing
                        ? "bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-md"
                        : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                    )}
                  >
                    <Languages className="w-3.5 h-3.5" />
                    {isArticleTranslationProcessing ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        Übersetze…
                      </>
                    ) : (
                      "Artikel übersetzen"
                    )}
                  </button>
                )}
              </div>

              <a
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors group/link"
              >
                <span className="font-medium">Original lesen</span>
                <ExternalLink className="w-3.5 h-3.5 group-hover/link:translate-x-0.5 transition-transform" />
              </a>
            </div>
          </div>
        </div>
      </motion.article>

      {/* Translation Modal */}
      {showTranslationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative bg-white dark:bg-zinc-900 rounded-2xl w-full max-w-4xl max-h-[80vh] overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex-1 pr-4">
                <h3 className="text-lg font-bold text-zinc-900 dark:text-white line-clamp-2">
                  {displayTitle}
                </h3>
              </div>
              <button
                onClick={() => {
                  setShowTranslationModal(false);
                }}
                className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto max-h-[60vh]">
              {isArticleTranslationProcessing ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <RefreshCw className="w-12 h-12 text-purple-500 animate-spin mb-4" />
                  <p className="text-lg text-purple-600 dark:text-purple-400 mb-2">
                    Artikel wird übersetzt…
                  </p>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    Dies kann einige Sekunden dauern
                  </p>
                </div>
              ) : articleTranslationData?.status === "completed" &&
                articleTranslationData.translated_text ? (
                <div className="prose dark:prose-invert max-w-none">
                  <div className="rounded-lg bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-4 mb-6">
                    <div className="flex items-center gap-2 text-sm text-purple-700 dark:text-purple-300">
                      <Languages className="w-4 h-4" />
                      Originalsprache ist {getGermanName(article.language) || "unbekannt"}
                    </div>
                  </div>
                  <div className="text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap">
                    {articleTranslationData.translated_text}
                  </div>
                </div>
              ) : articleError || articleTranslationData?.status === "error" ? (
                <div className="text-center py-12">
                  <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
                  <p className="text-lg text-zinc-600 dark:text-zinc-400 mb-2">
                    Übersetzung fehlgeschlagen
                  </p>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">
                    Bitte versuche es später erneut.
                  </p>
                  <button
                    onClick={handleRetryArticleTranslation}
                    className="px-4 py-2 rounded-lg bg-purple-600 text-white hover:bg-purple-700 transition-colors"
                  >
                    Erneut versuchen
                  </button>
                </div>
              ) : (
                <div className="text-center py-12">
                  <Languages className="w-12 h-12 text-zinc-400 mx-auto mb-4" />
                  <p className="text-lg text-zinc-600 dark:text-zinc-400 mb-2">
                    Übersetzung noch nicht verfügbar
                  </p>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    Der Übersetzungsprozess wurde gestartet und wird bald verfügbar sein
                  </p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center justify-between">
                <div className="text-sm text-zinc-500 dark:text-zinc-400">
                  {articleTranslationData?.status === "completed"
                    ? "Übersetzt mit Google Translate"
                    : "Übersetzung wird verarbeitet"}
                </div>
                <button
                  onClick={() => setShowTranslationModal(false)}
                  className="px-4 py-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
                >
                  Schließen
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}