import { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Search,
  Filter,
  BarChart3,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  Sparkles,
  RefreshCw,
  Newspaper,
  ArrowLeft,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { newsApi } from "../api/client";
import { LoadingSpinner } from "../components/shared/LoadingSpinner";
import {
  cn,
  formatTimelineDate,
  getTimelineAxisLabel,
  getTimelineTickInterval,
} from "../lib/utils";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from "recharts";

import { NewsArticle } from "../components/shared/NewsArticle";
import { NewsFiltersPanel } from "../components/shared/NewsFilterPanel";
import { useBatchTranslation } from "../hooks/useNews";

const getStartDateTime = (timeRange: string): Date => {
  const now = new Date();
  const start = new Date(now);

  switch (timeRange) {
    case "24h":
      start.setHours(now.getHours() - 24);
      break;
    case "7d":
      start.setDate(now.getDate() - 7);
      break;
    case "1m":
      start.setMonth(now.getMonth() - 1);
      break;
    case "3m":
      start.setMonth(now.getMonth() - 3);
      break;
    default:
      start.setDate(now.getDate() - 7);
  }

  return start;
};

const getEndDateTime = (): Date => {
  return new Date();
};

export function News() {
  const [filters, setFilters] = useState({
    keywords: "",
    tone: 0,
    is_tone_absolute: false,
    tone_operator: ">" as ">" | "<" | "=",
    source_country: "",
    source_language: "",
    timeRange: "7d",
    max_records: 12,
  });
  const [toneEnabled, setToneEnabled] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [activeView, setActiveView] = useState<
    "articles" | "chart" | "timeline"
  >("articles");
  const [articles, setArticles] = useState<any[]>([]);
  const [toneChart, setToneChart] = useState<any[]>([]);
  const [timelineData, setTimelineData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [dataLoaded, setDataLoaded] = useState<boolean>(false);
  const [selectedBin, setSelectedBin] = useState<number | null>(null);
  const [binArticles, setBinArticles] = useState<any[]>([]);

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [binCurrentPage, setBinCurrentPage] = useState<number>(1);
  const itemsPerPage = 10;

  const { mutate: translateBatch } = useBatchTranslation();

  // Auto‑translate titles when page changes
  useEffect(() => {
    if (activeView === "articles" && articles.length > 0) {
      translateCurrentPageTitles();
    }
  }, [articles, currentPage, activeView]);

  useEffect(() => {
    if (selectedBin !== null && binArticles.length > 0) {
      translateBinPageTitles();
    }
  }, [binArticles, binCurrentPage, selectedBin]);

  const translateCurrentPageTitles = () => {
    const currentPageArticles = getCurrentPageArticles();
    const titles = currentPageArticles
      .filter((article) => !article.title_translated)
      .map((article) => article.title);

    if (titles.length > 0) {
      translateBatch(titles);
    }
  };

  const translateBinPageTitles = () => {
    const currentBinPageArticles = getCurrentBinPageArticles();
    const titles = currentBinPageArticles
      .filter((article) => !article.title_translated)
      .map((article) => article.title);

    if (titles.length > 0) {
      translateBatch(titles);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    setDataLoaded(true);
    setSelectedBin(null);
    setBinArticles([]);
    setCurrentPage(1);

    try {
      const commonParams: any = {
        keywords: filters.keywords,
        source_country: filters.source_country,
        source_language: filters.source_language,
        start_datetime: getStartDateTime(filters.timeRange),
        end_datetime: getEndDateTime(),
      };

      if (toneEnabled) {
        commonParams.tone = filters.tone;
        commonParams.tone_operator = filters.tone_operator;
        commonParams.is_tone_absolute = filters.is_tone_absolute;
      }

      if (activeView === "articles") {
        const articlesParams = {
          ...commonParams,
          max_records: filters.max_records || 12,
        };
        const data = await newsApi.getToneNews(articlesParams);
        setArticles(data);
      } else if (activeView === "chart") {
        const data = await newsApi.getToneChart(commonParams);
        setToneChart(data);
      } else if (activeView === "timeline" && filters.keywords) {
        const timelineParams = {
          keywords: filters.keywords,
          start_datetime: commonParams.start_datetime,
          end_datetime: commonParams.end_datetime,
        };
        const data = await newsApi.getToneTimeline(timelineParams);
        setTimelineData(data);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewChange = (view: "articles" | "chart" | "timeline") => {
    setActiveView(view);
    setDataLoaded(false);
    setSelectedBin(null);
    setBinArticles([]);
    setCurrentPage(1);
    setBinCurrentPage(1);

    if (view === "articles") {
      setArticles([]);
    } else if (view === "chart") {
      setToneChart([]);
    } else if (view === "timeline") {
      setTimelineData(null);
    }
  };

  const handleBinClick = (binValue: number) => {
    const selectedBinData = toneChart.find((bin) => bin.bin === binValue);
    if (selectedBinData && selectedBinData.toparts) {
      setSelectedBin(binValue);
      setBinArticles(selectedBinData.toparts);
      setBinCurrentPage(1);
    }
  };

  // Pagination helpers
  const getCurrentPageArticles = () => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return articles.slice(startIndex, startIndex + itemsPerPage);
  };

  const getCurrentBinPageArticles = () => {
    const startIndex = (binCurrentPage - 1) * itemsPerPage;
    return binArticles.slice(startIndex, startIndex + itemsPerPage);
  };

  const totalPages = Math.ceil(articles.length / itemsPerPage);
  const binTotalPages = Math.ceil(binArticles.length / itemsPerPage);

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleBinNextPage = () => {
    if (binCurrentPage < binTotalPages) {
      setBinCurrentPage(binCurrentPage + 1);
    }
  };

  const handleBinPrevPage = () => {
    if (binCurrentPage > 1) {
      setBinCurrentPage(binCurrentPage - 1);
    }
  };

  const chartData = useMemo(() => {
    if (!toneChart || toneChart.length === 0) return [];
    return toneChart.map((bin) => ({
      name: bin.bin.toFixed(1),
      value: bin.count,
      tone: bin.bin,
    }));
  }, [toneChart]);

  const timelineChartData = useMemo(() => {
    if (!timelineData?.data) return [];
    return timelineData.data.map((point: any) => ({
      date: point.date,
      tone: point.value,
    }));
  }, [timelineData]);

  const handleReset = () => {
    setFilters({
      keywords: "",
      tone: 0,
      is_tone_absolute: false,
      tone_operator: ">",
      source_country: "",
      source_language: "",
      timeRange: "7d",
      max_records: 12,
    });
    setToneEnabled(false);
    setArticles([]);
    setToneChart([]);
    setTimelineData(null);
    setDataLoaded(false);
    setSelectedBin(null);
    setBinArticles([]);
    setCurrentPage(1);
    setBinCurrentPage(1);
  };

  const canFetch = () => {
    if (loading) return false;
    if (activeView === "articles") {
      // For articles, we allow fetch even without keywords if tone filter is enabled
      return filters.keywords !== "" || toneEnabled;
    }
    // Chart and timeline require keywords
    return filters.keywords !== "";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="max-w-7xl mx-auto"
    >
      {/* Header */}
      <header className="mb-8 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-4xl md:text-5xl font-black mb-4 text-zinc-900 dark:text-white leading-tight"
        >
          Globale Nachrichten nach Stimmung
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-xl text-zinc-600 dark:text-zinc-400 max-w-3xl mx-auto leading-relaxed"
        >
          Nachrichten aus aller Welt verstehen und einordnen können dank
          automatischer Übersetzung und Tonalitätsanalyse.
        </motion.p>
      </header>

      {/* === TOP CONTROLS – always visible === */}
      <div className="space-y-4 mb-8">
        {/* Row 1: Search + Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
            <input
              type="text"
              value={filters.keywords}
              onChange={(e) =>
                setFilters({ ...filters, keywords: e.target.value })
              }
              placeholder="Nach Themen suchen..."
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={fetchData}
              disabled={!canFetch()}
              className={cn(
                "inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl font-medium transition-all shadow-sm",
                !canFetch()
                  ? "bg-zinc-300 dark:bg-zinc-700 text-zinc-500 dark:text-zinc-400 cursor-not-allowed"
                  : "bg-blue-600 text-white hover:bg-blue-700",
              )}
            >
              {loading ? (
                <RefreshCw className="w-5 h-5 animate-spin" />
              ) : (
                <Search className="w-5 h-5" />
              )}
              {loading
                ? "Suche läuft…"
                : activeView === "articles"
                  ? "Artikel suchen"
                  : "Daten abrufen"}
            </button>
            <button
              onClick={handleReset}
              className="px-6 py-3.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
            >
              Zurücksetzen
            </button>
          </div>
        </div>

        {/* Row 2: Time Range – always visible, compact pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <CalendarDays className="w-5 h-5 text-zinc-500 shrink-0" />
          <div className="flex gap-1.5">
            {[
              { id: "24h", label: "24h" },
              { id: "7d", label: "7 Tage" },
              { id: "1m", label: "1 Monat" },
              { id: "3m", label: "3 Monate" },
            ].map((range) => (
              <button
                key={range.id}
                onClick={() => setFilters({ ...filters, timeRange: range.id })}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap",
                  filters.timeRange === range.id
                    ? "bg-blue-600 text-white shadow"
                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700",
                )}
              >
                {range.label}
              </button>
            ))}
          </div>
        </div>

        {/* Row 3: View Toggle + Filter Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            <button
              onClick={() => handleViewChange("articles")}
              className={cn(
                "flex-1 sm:flex-none px-4 py-3 rounded-xl text-sm font-medium transition-all",
                activeView === "articles"
                  ? "bg-blue-600 text-white shadow-lg"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700",
              )}
            >
              <span className="flex items-center gap-2 justify-center">
                <Newspaper className="w-4 h-4" />
                <span className="xs:inline">Artikel</span>
              </span>
            </button>
            <button
              onClick={() => handleViewChange("chart")}
              className={cn(
                "flex-1 sm:flex-none px-4 py-3 rounded-xl text-sm font-medium transition-all",
                activeView === "chart"
                  ? "bg-blue-600 text-white shadow-lg"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700",
              )}
            >
              <span className="flex items-center gap-2 justify-center">
                <BarChart3 className="w-4 h-4" />
                <span className="xs:inline">Verteilung</span>
              </span>
            </button>
            <button
              onClick={() => handleViewChange("timeline")}
              className={cn(
                "flex-1 sm:flex-none px-4 py-3 rounded-xl text-sm font-medium transition-all",
                activeView === "timeline"
                  ? "bg-blue-600 text-white shadow-lg"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700",
              )}
            >
              <span className="flex items-center gap-2 justify-center">
                <TrendingUp className="w-4 h-4" />
                <span className="xs:inline">Zeitverlauf</span>
              </span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
            >
              <Filter className="w-4 h-4" />
              <span className="text-sm font-medium hidden sm:inline">
                Erweiterte Filter
              </span>
              {showFilters ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
            {toneEnabled && (
              <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-50 dark:bg-purple-900/30 border border-purple-200 dark:border-purple-800">
                <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                <span className="text-xs font-medium text-purple-700 dark:text-purple-300">
                  Tonfilter aktiv
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Filter Panel (collapsible)*/}
      <NewsFiltersPanel
        filters={filters}
        setFilters={setFilters}
        toneEnabled={toneEnabled}
        setToneEnabled={setToneEnabled}
        isOpen={showFilters}
        activeView={activeView}
      />

      {/* Content Area */}
      <div className="min-h-[500px] mt-6">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <LoadingSpinner />
          </div>
        ) : (
          <>
            {/* ========== ARTICLES VIEW ========== */}
            {activeView === "articles" && (
              <>
                {dataLoaded && articles.length > 0 ? (
                  <div className="space-y-6">
                    {/* Articles grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {getCurrentPageArticles().map((article, index) => (
                        <NewsArticle
                          key={`${article.url}-${index}`}
                          article={article}
                          index={index}
                        />
                      ))}
                    </div>

                    {/* Pagination (single, bottom) */}
                    {totalPages > 1 && (
                      <div className="flex items-center justify-between pt-4 border-t border-zinc-200 dark:border-zinc-800">
                        <div className="text-sm text-zinc-600 dark:text-zinc-400">
                          Seite {currentPage} von {totalPages}
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={handlePrevPage}
                            disabled={currentPage === 1}
                            className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-zinc-200 dark:hover:bg-zinc-700"
                          >
                            <ChevronLeft className="w-4 h-4" />
                            <span className="hidden sm:inline">Zurück</span>
                          </button>
                          <button
                            onClick={handleNextPage}
                            disabled={currentPage === totalPages}
                            className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-zinc-200 dark:hover:bg-zinc-700"
                          >
                            <span className="hidden sm:inline">Weiter</span>
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : dataLoaded ? (
                  <div className="text-center py-16 px-4">
                    <div className="bg-zinc-100 dark:bg-zinc-800 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <Newspaper className="w-10 h-10 text-zinc-500" />
                    </div>
                    <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">
                      Keine Artikel gefunden
                    </h3>
                    <p className="text-zinc-600 dark:text-zinc-400 max-w-md mx-auto">
                      Versuche es mit anderen Suchbegriffen, einem längeren
                      Zeitraum oder deaktiviere den Tonfilter.
                    </p>
                  </div>
                ) : (
                  <div className="text-center py-16 px-4">
                    <div className="bg-zinc-100 dark:bg-zinc-800 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <Search className="w-10 h-10 text-zinc-500" />
                    </div>
                    <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">
                      Starte deine Suche
                    </h3>
                    <p className="text-zinc-600 dark:text-zinc-400 max-w-md mx-auto">
                      Hinweis: Du kannst auch ohne Thema Artikel abrufen, sofern
                      der Tonalitätsfilter gesetzt ist.
                    </p>
                  </div>
                )}
              </>
            )}

            {/* ========== CHART VIEW ========== */}
            {activeView === "chart" && (
              <>
                {dataLoaded && toneChart.length > 0 ? (
                  <>
                    {selectedBin !== null ? (
                      <div>
                        {/* Breadcrumb */}
                        <div className="mb-6 flex items-center gap-2 text-sm">
                          <button
                            onClick={() => {
                              setSelectedBin(null);
                              setBinArticles([]);
                              setBinCurrentPage(1);
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
                          >
                            <ArrowLeft className="w-4 h-4" />
                            Verteilung
                          </button>
                          <ChevronRight className="w-4 h-4 text-zinc-400" />
                          <span className="font-medium">
                            Tonalität {selectedBin.toFixed(1)}
                          </span>
                        </div>

                        <div className="mb-6">
                          <h3 className="text-2xl font-bold text-zinc-900 dark:text-white mb-2">
                            Artikel mit Tonalitätswert {selectedBin.toFixed(1)}
                          </h3>
                          <p className="text-zinc-600 dark:text-zinc-400">
                            {binArticles.length} Artikel gefunden
                          </p>
                        </div>

                        {/* Bin articles grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          {getCurrentBinPageArticles().map((article, index) => (
                            <NewsArticle
                              key={`${article.url}-${index}`}
                              article={article}
                              index={index}
                            />
                          ))}
                        </div>

                        {/* Bin pagination */}
                        {binTotalPages > 1 && (
                          <div className="flex items-center justify-between pt-6 mt-6 border-t border-zinc-200 dark:border-zinc-800">
                            <div className="text-sm text-zinc-600 dark:text-zinc-400">
                              Seite {binCurrentPage} von {binTotalPages}
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={handleBinPrevPage}
                                disabled={binCurrentPage === 1}
                                className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-zinc-200 dark:hover:bg-zinc-700"
                              >
                                <ChevronLeft className="w-4 h-4" />
                                <span className="hidden sm:inline">Zurück</span>
                              </button>
                              <button
                                onClick={handleBinNextPage}
                                disabled={binCurrentPage === binTotalPages}
                                className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-zinc-200 dark:hover:bg-zinc-700"
                              >
                                <span className="hidden sm:inline">Weiter</span>
                                <ChevronRight className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {/* Chart header */}
                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-6 border border-blue-200 dark:border-blue-800">
                          <div className="flex flex-wrap items-center justify-between gap-4">
                            <div>
                              <h3 className="text-lg font-bold text-blue-800 dark:text-blue-300 mb-1">
                                Tonalitätsverteilung
                              </h3>
                              <div className="flex items-center gap-3">
                                <p className="text-blue-700 dark:text-blue-400">
                                  {toneChart.reduce(
                                    (sum, bin) => sum + bin.count,
                                    0,
                                  )}{" "}
                                  Artikel
                                </p>
                                {toneEnabled && (
                                  <span className="text-sm px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">
                                    Tonfilter: {filters.tone}
                                    {filters.tone_operator}
                                  </span>
                                )}
                              </div>
                            </div>
                            <p className="text-xs text-blue-600 dark:text-blue-400">
                              Klicke auf einen Balken, um die Artikel zu sehen
                            </p>
                          </div>
                        </div>

                        {/* Chart */}
                        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6">
                          <div className="h-[400px]">
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart data={chartData}>
                                <CartesianGrid
                                  strokeDasharray="3 3"
                                  stroke="#374151"
                                />
                                <XAxis
                                  dataKey="name"
                                  stroke="#9ca3af"
                                  label={{
                                    value: "Tonalität (Tone)",
                                    position: "insideBottom",
                                    offset: -5,
                                    fill: "#9ca3af",
                                  }}
                                />
                                <YAxis
                                  stroke="#9ca3af"
                                  label={{
                                    value: "Anzahl Artikel",
                                    angle: -90,
                                    position: "insideLeft",
                                    fill: "#9ca3af",
                                  }}
                                />
                                <Tooltip
                                  contentStyle={{
                                    backgroundColor: "rgb(24 24 27)",
                                    borderColor: "rgb(63 63 70)",
                                    borderRadius: "12px",
                                  }}
                                  itemStyle={{ color: "#3b82f6" }}
                                  formatter={(value) => [
                                    `${value} Artikel`,
                                    "Anzahl",
                                  ]}
                                  labelFormatter={(label) =>
                                    `Tonalität: ${label}`
                                  }
                                />
                                <Bar
                                  dataKey="value"
                                  onClick={(_data, index) => {
                                    const selectedData = chartData[index];
                                    if (selectedData) {
                                      handleBinClick(selectedData.tone);
                                    }
                                  }}
                                >
                                  {chartData.map((entry, index) => (
                                    <Cell
                                      key={`cell-${index}`}
                                      fill={
                                        entry.tone > 2
                                          ? "#10b981"
                                          : entry.tone > 0
                                            ? "#84cc16"
                                            : entry.tone > -2
                                              ? "#f59e0b"
                                              : "#ef4444"
                                      }
                                      style={{ cursor: "pointer" }}
                                      className="hover:opacity-80 transition-opacity"
                                    />
                                  ))}
                                </Bar>
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                          {/* Legend */}
                          <div className="mt-6 flex flex-wrap gap-4 justify-center">
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 rounded-full bg-rose-500" />
                              <span className="text-sm text-zinc-600 dark:text-zinc-400">
                                Sehr negativ (-10 bis -2)
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 rounded-full bg-amber-500" />
                              <span className="text-sm text-zinc-600 dark:text-zinc-400">
                                Leicht negativ (-2 bis 0)
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 rounded-full bg-lime-500" />
                              <span className="text-sm text-zinc-600 dark:text-zinc-400">
                                Leicht positiv (0 bis 2)
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 rounded-full bg-emerald-500" />
                              <span className="text-sm text-zinc-600 dark:text-zinc-400">
                                Sehr positiv (2 bis 10)
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                ) : dataLoaded ? (
                  <div className="text-center py-16 px-4">
                    <div className="bg-zinc-100 dark:bg-zinc-800 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <BarChart3 className="w-10 h-10 text-zinc-500" />
                    </div>
                    <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">
                      Keine Daten für diese Filterkombination
                    </h3>
                    <p className="text-zinc-600 dark:text-zinc-400 max-w-md mx-auto">
                      Versuche andere Suchbegriffe, einen längeren Zeitraum oder
                      deaktiviere den Tonfilter.
                    </p>
                  </div>
                ) : (
                  <div className="text-center py-16 px-4">
                    <div className="bg-zinc-100 dark:bg-zinc-800 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <Search className="w-10 h-10 text-zinc-500" />
                    </div>
                    <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">
                      Suchbegriff eingeben
                    </h3>
                    <p className="text-zinc-600 dark:text-zinc-400 max-w-md mx-auto">
                      Gib oben ein Thema ein, um die Tonalitätsverteilung zu
                      sehen.
                    </p>
                  </div>
                )}
              </>
            )}

            {/* ========== TIMELINE VIEW ========== */}
            {activeView === "timeline" && (
              <>
                {dataLoaded && timelineData ? (
                  <div className="space-y-6">
                    {/* Timeline header */}
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-6 border border-blue-200 dark:border-blue-800">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <h3 className="text-lg font-bold text-blue-800 dark:text-blue-300 mb-1">
                            Tonalitätsverlauf für "{filters.keywords}"
                          </h3>
                          <div className="flex items-center gap-3">
                            <p className="text-blue-700 dark:text-blue-400">
                              {timelineData.data?.length || 0} Datenpunkte
                            </p>
                            <span className="text-sm px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">
                              Auflösung:{" "}
                              {getTimelineAxisLabel(
                                timelineData.date_resolution,
                              )}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Timeline chart */}
                    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6">
                      <div className="h-[400px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={timelineChartData}>
                            <CartesianGrid
                              strokeDasharray="3 3"
                              stroke="#374151"
                            />
                            <XAxis
                              dataKey="date"
                              stroke="#9ca3af"
                              tickFormatter={(date) =>
                                formatTimelineDate(
                                  date,
                                  timelineData.date_resolution,
                                )
                              }
                              label={{
                                value: getTimelineAxisLabel(
                                  timelineData.date_resolution,
                                ),
                                position: "insideBottom",
                                offset: -5,
                                fill: "#9ca3af",
                              }}
                              interval={getTimelineTickInterval(
                                timelineChartData.length,
                                timelineData.date_resolution,
                              )}
                            />
                            <YAxis
                              stroke="#9ca3af"
                              label={{
                                value: "Durchschn. Tonalität",
                                angle: -90,
                                position: "insideLeft",
                                fill: "#9ca3af",
                              }}
                            />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: "rgb(24 24 27)",
                                borderColor: "rgb(63 63 70)",
                                borderRadius: "12px",
                              }}
                              formatter={(value) => [
                                typeof value === "number"
                                  ? value.toFixed(2)
                                  : value,
                                "Tonalität",
                              ]}
                              labelFormatter={(label) => {
                                const resolution =
                                  timelineData.date_resolution || "day";
                                return `Zeitpunkt: ${formatTimelineDate(label, resolution)}`;
                              }}
                            />
                            <Line
                              type="monotone"
                              dataKey="tone"
                              stroke="#3b82f6"
                              strokeWidth={2}
                              dot={{
                                r:
                                  timelineData.date_resolution === "day"
                                    ? 4
                                    : 2,
                              }}
                              activeDot={{
                                r:
                                  timelineData.date_resolution === "day"
                                    ? 6
                                    : 4,
                              }}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800 text-center text-xs text-zinc-500 dark:text-zinc-400">
                        {timelineData.date_resolution === "15m"
                          ? "Daten alle 15 Minuten"
                          : timelineData.date_resolution === "hour"
                            ? "Stündliche Durchschnittswerte"
                            : "Tägliche Durchschnittswerte"}
                      </div>
                    </div>
                  </div>
                ) : dataLoaded ? (
                  <div className="text-center py-16 px-4">
                    <div className="bg-zinc-100 dark:bg-zinc-800 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <TrendingUp className="w-10 h-10 text-zinc-500" />
                    </div>
                    <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">
                      Kein Zeitverlauf gefunden
                    </h3>
                    <p className="text-zinc-600 dark:text-zinc-400 max-w-md mx-auto">
                      Für "{filters.keywords}" gibt es keine Daten. Versuche
                      andere Begriffe oder einen anderen Zeitraum.
                    </p>
                  </div>
                ) : (
                  <div className="text-center py-16 px-4">
                    <div className="bg-zinc-100 dark:bg-zinc-800 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <Search className="w-10 h-10 text-zinc-500" />
                    </div>
                    <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">
                      Suchbegriff eingeben
                    </h3>
                    <p className="text-zinc-600 dark:text-zinc-400 max-w-md mx-auto">
                      Gib oben ein Thema ein, um den Tonalitätsverlauf über die
                      Zeit zu sehen.
                    </p>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>

      {/* Stats Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-12 pt-8 border-t border-zinc-200 dark:border-zinc-800"
      >
        <div className="flex flex-wrap justify-center gap-6">
          {activeView === "articles" && (
            <div className="flex-1 min-w-[250px] max-w-[350px] text-center p-6 rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20">
              <div className="text-3xl font-black text-blue-600 dark:text-blue-400 mb-2">
                {articles?.length || 0}
              </div>
              <div className="text-zinc-700 dark:text-zinc-300 font-medium">
                Aktuelle Artikel
              </div>
            </div>
          )}
          {activeView === "chart" && (
            <div className="flex-1 min-w-[250px] max-w-[350px] text-center p-6 rounded-2xl bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20">
              <div className="text-3xl font-black text-purple-600 dark:text-purple-400 mb-2">
                {toneChart?.reduce((sum, bin) => sum + bin.count, 0) || 0}
              </div>
              <div className="text-zinc-700 dark:text-zinc-300 font-medium">
                Artikel im Datensatz
              </div>
            </div>
          )}
          {/* Diese Karte wird immer angezeigt */}
          <div className="flex-1 min-w-[250px] max-w-[350px] text-center p-6 rounded-2xl bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-800/20">
            <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400 mb-2">
              {dataLoaded ? "Geladen" : "Bereit"}
            </div>
            <div className="text-zinc-700 dark:text-zinc-300 font-medium">
              Daten von GDELT Project
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
