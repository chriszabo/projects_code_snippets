import { motion } from "framer-motion";
import {
  Filter,
  Globe,
  Sparkles,
  Flag,
  ListFilter,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import {
  cn,
  getAllLanguagesInFormat,
  getAllCountriesInFormat,
} from "../../lib/utils";

export function NewsFiltersPanel({
  filters,
  setFilters,
  toneEnabled,
  setToneEnabled,
  isOpen,
  activeView,
}: any) {
  const countries = getAllCountriesInFormat();
  const languages = getAllLanguagesInFormat();

  // For timeline view we show minimal filters (only the tone toggle might be relevant)
  if (activeView === "timeline") {
    return (
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: isOpen ? "auto" : 0 }}
        className="overflow-hidden"
      >
        <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800 mt-6">
          <div className="mt-4 p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
            <p className="text-sm text-amber-800 dark:text-amber-300">
              <span className="font-medium">Hinweis:</span> Für den Zeitverlauf
              werden nur Suchbegriffe und der Zeitraum verwendet. Weitere Filter
              sind hier nicht verfügbar.
            </p>
          </div>
        </div>
      </motion.div>
    );
  }

  // For articles and chart views – full filter panel (without time range)
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: isOpen ? "auto" : 0 }}
      className="overflow-hidden"
    >
      <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800 mt-6">
        <div className="grid grid-cols-1 gap-6">
          {/* Tone Filter Toggle */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border border-purple-200 dark:border-purple-800">
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "p-2 rounded-lg",
                  toneEnabled
                    ? "bg-purple-100 dark:bg-purple-900/30"
                    : "bg-zinc-100 dark:bg-zinc-800",
                )}
              >
                <Sparkles
                  className={cn(
                    "w-5 h-5",
                    toneEnabled
                      ? "text-purple-600 dark:text-purple-400"
                      : "text-zinc-500 dark:text-zinc-400",
                  )}
                />
              </div>
              <div>
                <h3 className="font-semibold text-zinc-900 dark:text-white">
                  Tonalitäts-Filter
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  {toneEnabled ? "Filter ist aktiv" : "Filter ist inaktiv"}
                </p>
              </div>
            </div>
            <button
              onClick={() => setToneEnabled(!toneEnabled)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all",
                toneEnabled
                  ? "bg-purple-600 text-white shadow-md"
                  : "bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300",
              )}
            >
              {toneEnabled ? (
                <>
                  <ToggleRight className="w-5 h-5" />
                  <span>Aktiv</span>
                </>
              ) : (
                <>
                  <ToggleLeft className="w-5 h-5" />
                  <span>Inaktiv</span>
                </>
              )}
            </button>
          </div>

          {/* Tone Filter Details (only if enabled) */}
          {toneEnabled && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                  <Sparkles className="w-4 h-4" />
                  Tonalität (Skala -10 bis +10)
                </label>
                <div className="flex items-center gap-2">
                  <select
                    value={filters.tone_operator || ">"}
                    onChange={(e) =>
                      setFilters({ ...filters, tone_operator: e.target.value })
                    }
                    className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  >
                    <option value=">">≥</option>
                    <option value="<">≤</option>
                    <option value="=">=</option>
                  </select>
                  <input
                    type="number"
                    min="-10"
                    max="10"
                    step="1"
                    value={filters.tone}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        tone: parseInt(e.target.value) || 0,
                      })
                    }
                    className="w-16 px-2 py-1.5 text-center rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="relative pt-2 pb-6">
                <input
                  type="range"
                  min="-10"
                  max="10"
                  step="1"
                  value={filters.tone || 0}
                  onChange={(e) =>
                    setFilters({ ...filters, tone: parseInt(e.target.value) })
                  }
                  className="w-full h-2 bg-gradient-to-r from-rose-500 via-amber-500 via-lime-500 to-emerald-500 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-blue-500 [&::-webkit-slider-thumb]:shadow-lg dark:[&::-webkit-slider-thumb]:bg-zinc-800"
                />
                <div className="flex justify-between text-xs text-zinc-500 dark:text-zinc-400 mt-2 px-1">
                  <span>Sehr negativ</span>
                  <span>negativ</span>
                  <span>neutral</span>
                  <span>positiv</span>
                  <span>Sehr positiv</span>
                </div>
                <div
                  className="absolute top-0 h-2 pointer-events-none"
                  style={{
                    left: `${((parseFloat(filters.tone || 0) + 10) / 20) * 100}%`,
                    transform: "translateX(-50%)",
                  }}
                >
                  <div className="w-0.5 h-4 -top-2 relative bg-blue-600 dark:bg-blue-400"></div>
                </div>
              </div>

              {/* <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={filters.is_tone_absolute || false}
                    onChange={(e) =>
                      setFilters({ ...filters, is_tone_absolute: e.target.checked })
                    }
                    className="w-4 h-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-zinc-700 dark:text-zinc-300">Absolute Werte verwenden</span>
                </label>
              </div> */}
            </div>
          )}

          {/* Max Records (only for articles view) */}
          {activeView === "articles" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                  <ListFilter className="w-4 h-4" />
                  Anzahl der Artikel (max. 250)
                </label>
                <input
                  type="number"
                  min="1"
                  max="250"
                  value={filters.max_records || 12}
                  onChange={(e) => {
                    const value = parseInt(e.target.value);
                    if (value >= 1 && value <= 250) {
                      setFilters({ ...filters, max_records: value });
                    }
                  }}
                  className="w-20 px-3 py-1.5 text-center rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="relative pt-2 pb-4">
                <input
                  type="range"
                  min="1"
                  max="250"
                  step="1"
                  value={filters.max_records || 12}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      max_records: parseInt(e.target.value),
                    })
                  }
                  className="w-full h-2 bg-gradient-to-r from-blue-400 to-blue-600 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-blue-500 [&::-webkit-slider-thumb]:shadow-lg dark:[&::-webkit-slider-thumb]:bg-zinc-800"
                />
                <div className="flex justify-between text-xs text-zinc-500 dark:text-zinc-400 mt-2 px-1">
                  <span>1</span>
                  <span>50</span>
                  <span>100</span>
                  <span>150</span>
                  <span>200</span>
                  <span>250</span>
                </div>
              </div>
            </div>
          )}

          {/* Country and Language (side by side) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
                <Flag className="w-4 h-4" />
                Quell-Land
              </label>
              <select
                value={filters.source_country || ""}
                onChange={(e) =>
                  setFilters({ ...filters, source_country: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Egal</option>
                {countries.map((country) => (
                  <option key={country.code} value={country.code}>
                    {country.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
                <Globe className="w-4 h-4" />
                Sprache
              </label>
              <select
                value={filters.source_language || ""}
                onChange={(e) =>
                  setFilters({ ...filters, source_language: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Egal</option>
                {languages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mt-6 pt-6 border-t border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-2 text-sm text-zinc-500">
            <Filter className="w-4 h-4" />
            <span>Erweiterte Filter</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
