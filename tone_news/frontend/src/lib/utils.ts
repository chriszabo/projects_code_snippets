import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatDate = (dateString: string) => {
  if (!dateString) return "";
  const match = dateString.match(
    /(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z/,
  );
  if (match) {
    const [, year, month, day, hour, minute] = match;
    return `${day}.${month}.${year} ${hour}:${minute}`;
  }
  return dateString;
};

export const formatTimeRangeForDisplay = (timeRange: string): string => {
  switch (timeRange) {
    case "24h":
      return "letzte 24 Stunden";
    case "7d":
      return "letzte 7 Tage";
    case "1m":
      return "letzter Monat";
    case "3m":
      return "letzte 3 Monate";
    default:
      return "letzte 7 Tage";
  }
};

export const formatTimelineDate = (
  dateString: string,
  resolution: string = "day",
): string => {
  if (!dateString) return "";

  const year = dateString.substring(0, 4);
  const month = dateString.substring(4, 6);
  const day = dateString.substring(6, 8);
  const hour = dateString.substring(9, 11) || "00";
  const minute = dateString.substring(11, 13) || "00";

  switch (resolution) {
    case "day":
      return `${day}.${month}`;
    case "hour":
      return `${day}.${month} ${hour}:00`;
    case "15m":
      return `${hour}:${minute}`;
    default:
      return `${day}.${month}.${year}`;
  }
};

export const getTimelineAxisLabel = (resolution: string = "day"): string => {
  switch (resolution) {
    case "hour":
      return "Stunde";
    case "15m":
      return "15-min Intervalle";
    default:
      return "Tag";
  }
};

export const getTimelineTickInterval = (
  dataLength: number,
  resolution: string,
): number => {
  if (resolution === "15m") {
    return Math.max(1, Math.floor(dataLength / 12));
  } else if (resolution === "hour") {
    return Math.max(1, Math.floor(dataLength / 6));
  }
  return Math.max(1, Math.floor(dataLength / 12));
};
interface LanguageInfo {
  "ISO 639-1": string | null;
  "ISO 639-3": string | null;
  germanName: string;
}

const LANGUAGE_CODES: Record<string, LanguageInfo> = {
  afrikaans: {
    "ISO 639-1": "af",
    "ISO 639-3": "afr",
    germanName: "Afrikaans",
  },
  albanian: {
    "ISO 639-1": "sq",
    "ISO 639-3": "sqi",
    germanName: "Albanisch",
  },
  arabic: {
    "ISO 639-1": "ar",
    "ISO 639-3": "ara",
    germanName: "Arabisch",
  },
  armenian: {
    "ISO 639-1": "hy",
    "ISO 639-3": "hye",
    germanName: "Armenisch",
  },
  azerbaijani: {
    "ISO 639-1": "az",
    "ISO 639-3": "aze",
    germanName: "Aserbaidschanisch",
  },
  bengali: {
    "ISO 639-1": "bn",
    "ISO 639-3": "ben",
    germanName: "Bengalisch",
  },
  bosnian: {
    "ISO 639-1": "bs",
    "ISO 639-3": "bos",
    germanName: "Bosnisch",
  },
  bulgarian: {
    "ISO 639-1": "bg",
    "ISO 639-3": "bul",
    germanName: "Bulgarisch",
  },
  catalan: {
    "ISO 639-1": "ca",
    "ISO 639-3": "cat",
    germanName: "Katalanisch",
  },
  "chinese (simplified)": {
    "ISO 639-1": "zh",
    "ISO 639-3": "zho",
    germanName: "Chinesisch (vereinfacht)",
  },
  "chinese (traditional)": {
    "ISO 639-1": "zh-tw",
    "ISO 639-3": "zho",
    germanName: "Chinesisch (traditionell)",
  },
  croatian: {
    "ISO 639-1": "hr",
    "ISO 639-3": "hrv",
    germanName: "Kroatisch",
  },
  czech: {
    "ISO 639-1": "cs",
    "ISO 639-3": "ces",
    germanName: "Tschechisch",
  },
  danish: {
    "ISO 639-1": "da",
    "ISO 639-3": "dan",
    germanName: "Dänisch",
  },
  dutch: {
    "ISO 639-1": "nl",
    "ISO 639-3": "nld",
    germanName: "Niederländisch",
  },
  english: {
    "ISO 639-1": "en",
    "ISO 639-3": "eng",
    germanName: "Englisch",
  },
  estonian: {
    "ISO 639-1": "et",
    "ISO 639-3": "est",
    germanName: "Estnisch",
  },
  finnish: {
    "ISO 639-1": "fi",
    "ISO 639-3": "fin",
    germanName: "Finnisch",
  },
  french: {
    "ISO 639-1": "fr",
    "ISO 639-3": "fra",
    germanName: "Französisch",
  },
  galician: {
    "ISO 639-1": "gl",
    "ISO 639-3": "glg",
    germanName: "Galizisch",
  },
  georgian: {
    "ISO 639-1": "ka",
    "ISO 639-3": "kat",
    germanName: "Georgisch",
  },
  german: {
    "ISO 639-1": "de",
    "ISO 639-3": "deu",
    germanName: "Deutsch",
  },
  greek: {
    "ISO 639-1": "el",
    "ISO 639-3": "ell",
    germanName: "Griechisch",
  },
  gujarati: {
    "ISO 639-1": "gu",
    "ISO 639-3": "guj",
    germanName: "Gujarati",
  },
  hebrew: {
    "ISO 639-1": "he",
    "ISO 639-3": "heb",
    germanName: "Hebräisch",
  },
  hindi: {
    "ISO 639-1": "hi",
    "ISO 639-3": "hin",
    germanName: "Hindi",
  },
  hungarian: {
    "ISO 639-1": "hu",
    "ISO 639-3": "hun",
    germanName: "Ungarisch",
  },
  icelandic: {
    "ISO 639-1": "is",
    "ISO 639-3": "isl",
    germanName: "Isländisch",
  },
  indonesian: {
    "ISO 639-1": "id",
    "ISO 639-3": "ind",
    germanName: "Indonesisch",
  },
  italian: {
    "ISO 639-1": "it",
    "ISO 639-3": "ita",
    germanName: "Italienisch",
  },
  japanese: {
    "ISO 639-1": "ja",
    "ISO 639-3": "jpn",
    germanName: "Japanisch",
  },
  kannada: {
    "ISO 639-1": "kn",
    "ISO 639-3": "kan",
    germanName: "Kannada",
  },
  kazakh: {
    "ISO 639-1": "kk",
    "ISO 639-3": "kaz",
    germanName: "Kasachisch",
  },
  korean: {
    "ISO 639-1": "ko",
    "ISO 639-3": "kor",
    germanName: "Koreanisch",
  },
  latvian: {
    "ISO 639-1": "lv",
    "ISO 639-3": "lav",
    germanName: "Lettisch",
  },
  lithuanian: {
    "ISO 639-1": "lt",
    "ISO 639-3": "lit",
    germanName: "Litauisch",
  },
  macedonian: {
    "ISO 639-1": "mk",
    "ISO 639-3": "mkd",
    germanName: "Mazedonisch",
  },
  malay: {
    "ISO 639-1": "ms",
    "ISO 639-3": "msa",
    germanName: "Malaiisch",
  },
  malayalam: {
    "ISO 639-1": "ml",
    "ISO 639-3": "mal",
    germanName: "Malayalam",
  },
  marathi: {
    "ISO 639-1": "mr",
    "ISO 639-3": "mar",
    germanName: "Marathi",
  },
  mongolian: {
    "ISO 639-1": "mn",
    "ISO 639-3": "mon",
    germanName: "Mongolisch",
  },
  nepali: {
    "ISO 639-1": "ne",
    "ISO 639-3": "nep",
    germanName: "Nepalesisch",
  },
  norwegian: {
    "ISO 639-1": "no",
    "ISO 639-3": "nor",
    germanName: "Norwegisch",
  },
  "norwegian nynorsk": {
    "ISO 639-1": "nn",
    "ISO 639-3": "nno",
    germanName: "Norwegisch nynorsk",
  },
  persian: {
    "ISO 639-1": "fa",
    "ISO 639-3": "fas",
    germanName: "Persisch",
  },
  polish: {
    "ISO 639-1": "pl",
    "ISO 639-3": "pol",
    germanName: "Polnisch",
  },
  portuguese: {
    "ISO 639-1": "pt",
    "ISO 639-3": "por",
    germanName: "Portugiesisch",
  },
  punjabi: {
    "ISO 639-1": "pa",
    "ISO 639-3": "pan",
    germanName: "Punjabi",
  },
  romanian: {
    "ISO 639-1": "ro",
    "ISO 639-3": "ron",
    germanName: "Rumänisch",
  },
  russian: {
    "ISO 639-1": "ru",
    "ISO 639-3": "rus",
    germanName: "Russisch",
  },
  serbian: {
    "ISO 639-1": "sr",
    "ISO 639-3": "srp",
    germanName: "Serbisch",
  },
  sinhalese: {
    "ISO 639-1": "si",
    "ISO 639-3": "sin",
    germanName: "Singhalesisch",
  },
  slovak: {
    "ISO 639-1": "sk",
    "ISO 639-3": "slk",
    germanName: "Slowakisch",
  },
  slovenian: {
    "ISO 639-1": "sl",
    "ISO 639-3": "slv",
    germanName: "Slowenisch",
  },
  somali: {
    "ISO 639-1": "so",
    "ISO 639-3": "som",
    germanName: "Somalisch",
  },
  spanish: {
    "ISO 639-1": "es",
    "ISO 639-3": "spa",
    germanName: "Spanisch",
  },
  swahili: {
    "ISO 639-1": "sw",
    "ISO 639-3": "swa",
    germanName: "Suaheli",
  },
  swedish: {
    "ISO 639-1": "sv",
    "ISO 639-3": "swe",
    germanName: "Schwedisch",
  },
  tamil: {
    "ISO 639-1": "ta",
    "ISO 639-3": "tam",
    germanName: "Tamil",
  },
  telugu: {
    "ISO 639-1": "te",
    "ISO 639-3": "tel",
    germanName: "Telugu",
  },
  thai: {
    "ISO 639-1": "th",
    "ISO 639-3": "tha",
    germanName: "Thai",
  },
  tibetan: {
    "ISO 639-1": "bo",
    "ISO 639-3": "bod",
    germanName: "Tibetisch",
  },
  turkish: {
    "ISO 639-1": "tr",
    "ISO 639-3": "tur",
    germanName: "Türkisch",
  },
  ukrainian: {
    "ISO 639-1": "uk",
    "ISO 639-3": "ukr",
    germanName: "Ukrainisch",
  },
  urdu: {
    "ISO 639-1": "ur",
    "ISO 639-3": "urd",
    germanName: "Urdu",
  },
  vietnamese: {
    "ISO 639-1": "vi",
    "ISO 639-3": "vie",
    germanName: "Vietnamesisch",
  },
};
export function getGermanName(englishName: string): string | null {
  // Convert input to lowercase to match our map keys
  const key = englishName.toLowerCase().trim();

  // Check if the key exists in our map
  if (key in LANGUAGE_CODES) {
    return LANGUAGE_CODES[key].germanName;
  }

  // Handle some common variations or partial matches
  const normalizedKey = normalizeEnglishName(key);
  if (normalizedKey in LANGUAGE_CODES) {
    return LANGUAGE_CODES[normalizedKey].germanName;
  }

  return null;
}

function normalizeEnglishName(name: string): string {
  const withoutParentheses = name.replace(/\s*\([^)]*\)/g, "").trim();

  if (withoutParentheses.includes("chinese")) {
    if (name.includes("simplified") || name.includes("hans")) {
      return "chinese (simplified)";
    }
    if (name.includes("traditional") || name.includes("hant")) {
      return "chinese (traditional)";
    }
    return "chinese (simplified)";
  }

  for (const key in LANGUAGE_CODES) {
    const cleanKey = key.replace(/\s*\([^)]*\)/g, "").trim();
    if (cleanKey.includes(name) || name.includes(cleanKey)) {
      return key;
    }
  }

  return name;
}

export function getAllLanguagesInFormat(): Array<{
  code: string;
  name: string;
}> {
  const result: Array<{ code: string; name: string }> = [];
  const usedCodes = new Set<string>();

  for (const info of Object.values(LANGUAGE_CODES)) {
    if (info["ISO 639-3"]) {
      const code = info["ISO 639-3"];
      const name = info.germanName;

      if (usedCodes.has(code)) {
        continue;
      }

      usedCodes.add(code);
      result.push({ code, name });
    }
  }

  result.sort((a, b) => a.name.localeCompare(b.name, "de"));

  return result;
}

interface CountryInfo {
  code: string;
  germanName: string;
}

const FIPS_CODES: Record<string, CountryInfo> = {
  afghanistan: { code: "AF", germanName: "Afghanistan" },
  "akrotiri sovereign base area": {
    code: "AX",
    germanName: "Akrotiri Sovereign Base Area",
  },
  albania: { code: "AL", germanName: "Albanien" },
  algeria: { code: "AG", germanName: "Algerien" },
  "american samoa": { code: "AQ", germanName: "Amerikanisch-Samoa" },
  andorra: { code: "AN", germanName: "Andorra" },
  angola: { code: "AO", germanName: "Angola" },
  anguilla: { code: "AV", germanName: "Anguilla" },
  antarctica: { code: "AY", germanName: "Antarktis" },
  "antigua and barbuda": { code: "AC", germanName: "Antigua und Barbuda" },
  argentina: { code: "AR", germanName: "Argentinien" },
  armenia: { code: "AM", germanName: "Armenien" },
  aruba: { code: "AA", germanName: "Aruba" },
  "ashmore and cartier islands": {
    code: "AT",
    germanName: "Ashmore- und Cartierinseln",
  },
  australia: { code: "AS", germanName: "Australien" },
  austria: { code: "AU", germanName: "Österreich" },
  azerbaijan: { code: "AJ", germanName: "Aserbaidschan" },
  "bahamas, the": { code: "BF", germanName: "Bahamas" },
  bahrain: { code: "BA", germanName: "Bahrain" },
  "baker island": { code: "FQ", germanName: "Bakerinsel" },
  bangladesh: { code: "BG", germanName: "Bangladesch" },
  barbados: { code: "BB", germanName: "Barbados" },
  "bassas da india": { code: "BS", germanName: "Bassas da India" },
  belarus: { code: "BO", germanName: "Weißrussland" },
  belgium: { code: "BE", germanName: "Belgien" },
  belize: { code: "BH", germanName: "Belize" },
  benin: { code: "BN", germanName: "Benin" },
  bermuda: { code: "BD", germanName: "Bermuda" },
  bhutan: { code: "BT", germanName: "Bhutan" },
  bolivia: { code: "BL", germanName: "Bolivien" },
  "bosnia-herzegovina": { code: "BK", germanName: "Bosnien und Herzegowina" },
  botswana: { code: "BC", germanName: "Botswana" },
  "bouvet island": { code: "BV", germanName: "Bouvetinsel" },
  brazil: { code: "BR", germanName: "Brasilien" },
  "british indian ocean territory": {
    code: "IO",
    germanName: "Britisches Territorium im Indischen Ozean",
  },
  "british virgin islands": {
    code: "VI",
    germanName: "Britische Jungferninseln",
  },
  brunei: { code: "BX", germanName: "Brunei" },
  bulgaria: { code: "BU", germanName: "Bulgarien" },
  "burkina faso": { code: "UV", germanName: "Burkina Faso" },
  burundi: { code: "BY", germanName: "Burundi" },
  cambodia: { code: "CB", germanName: "Kambodscha" },
  cameroon: { code: "CM", germanName: "Kamerun" },
  canada: { code: "CA", germanName: "Kanada" },
  "cape verde": { code: "CV", germanName: "Kap Verde" },
  "cayman islands": { code: "CJ", germanName: "Kaimaninseln" },
  "central african republic": {
    code: "CT",
    germanName: "Zentralafrikanische Republik",
  },
  chad: { code: "CD", germanName: "Tschad" },
  chile: { code: "CI", germanName: "Chile" },
  china: { code: "CH", germanName: "China" },
  "christmas island": { code: "KT", germanName: "Weihnachtsinsel" },
  "clipperton island": { code: "IP", germanName: "Clippertoninsel" },
  "cocos keeling islands": { code: "CK", germanName: "Kokosinseln" },
  colombia: { code: "CO", germanName: "Kolumbien" },
  comoros: { code: "CN", germanName: "Komoren" },
  congo: { code: "CF", germanName: "Kongo" },
  "cook islands": { code: "CW", germanName: "Cookinseln" },
  "coral sea islands": { code: "CR", germanName: "Korallenmeerinseln" },
  "costa rica": { code: "CS", germanName: "Costa Rica" },
  "cote d'ivoire": { code: "IV", germanName: "Elfenbeinküste" },
  croatia: { code: "HR", germanName: "Kroatien" },
  cuba: { code: "CU", germanName: "Kuba" },
  cyprus: { code: "CY", germanName: "Zypern" },
  "czech republic": { code: "EZ", germanName: "Tschechische Republik" },
  czechoslovakia: { code: "LO", germanName: "Tschechoslowakei" },
  "democratic republic of the congo": {
    code: "CG",
    germanName: "Demokratische Republik Kongo",
  },
  denmark: { code: "DA", germanName: "Dänemark" },
  "dhekelia sovereign base area": { code: "DX", germanName: "Dhekelia" },
  djibouti: { code: "DJ", germanName: "Dschibuti" },
  dominica: { code: "DO", germanName: "Dominica" },
  "dominican republic": { code: "DR", germanName: "Dominikanische Republik" },
  "east timor": { code: "TT", germanName: "Osttimor" },
  ecuador: { code: "EC", germanName: "Ecuador" },
  egypt: { code: "EG", germanName: "Ägypten" },
  "el salvador": { code: "ES", germanName: "El Salvador" },
  "equatorial guinea": { code: "GV", germanName: "Äquatorialguinea" },
  eritrea: { code: "ER", germanName: "Eritrea" },
  estonia: { code: "EN", germanName: "Estland" },
  ethiopia: { code: "ET", germanName: "Äthiopien" },
  "etorofu, habomai, kunashiri and shikotan islands": {
    code: "PJ",
    germanName: "Etorofu, Habomai, Kunashiri und Shikotan",
  },
  "europa island": { code: "EU", germanName: "Europainsel" },
  "falkland islands islas malvinas": {
    code: "FK",
    germanName: "Falklandinseln",
  },
  "faroe islands": { code: "FO", germanName: "Färöer" },
  fiji: { code: "FJ", germanName: "Fidschi" },
  finland: { code: "FI", germanName: "Finnland" },
  france: { code: "FR", germanName: "Frankreich" },
  "french guiana": { code: "FG", germanName: "Französisch-Guayana" },
  "french polynesia": { code: "FP", germanName: "Französisch-Polynesien" },
  "french southern and antarctic lands": {
    code: "FS",
    germanName: "Französisch-Süd- und Antarktisgebiete",
  },
  gabon: { code: "GB", germanName: "Gabon" },
  gambia: { code: "GA", germanName: "Gambia" },
  "gaza strip": { code: "GZ", germanName: "Gaza-Streifen" },
  georgia: { code: "GG", germanName: "Georgien" },
  germany: { code: "GM", germanName: "Deutschland" },
  ghana: { code: "GH", germanName: "Ghana" },
  gibraltar: { code: "GI", germanName: "Gibraltar" },
  "glorioso islands": { code: "GO", germanName: "Glorioso-Inseln" },
  greece: { code: "GR", germanName: "Griechenland" },
  greenland: { code: "GL", germanName: "Grönland" },
  grenada: { code: "GJ", germanName: "Grenada" },
  guadeloupe: { code: "GP", germanName: "Guadeloupe" },
  guam: { code: "GQ", germanName: "Guam" },
  guatemala: { code: "GT", germanName: "Guatemala" },
  guernsey: { code: "GK", germanName: "Guernsey" },
  "guinea-bissau": { code: "PU", germanName: "Guinea-Bissau" },
  guyana: { code: "GY", germanName: "Guyana" },
  haiti: { code: "HA", germanName: "Haiti" },
  "heard island and mcdonald islands": {
    code: "HM",
    germanName: "Heard- und McDonaldinseln",
  },
  honduras: { code: "HO", germanName: "Honduras" },
  "hong kong": { code: "HK", germanName: "Hongkong" },
  "howland island": { code: "HQ", germanName: "Howlandinsel" },
  hungary: { code: "HU", germanName: "Ungarn" },
  iceland: { code: "IC", germanName: "Island" },
  india: { code: "IN", germanName: "Indien" },
  indonesia: { code: "ID", germanName: "Indonesien" },
  iran: { code: "IR", germanName: "Iran" },
  iraq: { code: "IZ", germanName: "Irak" },
  ireland: { code: "EI", germanName: "Irland" },
  "isle of man": { code: "IM", germanName: "Isle of Man" },
  israel: { code: "IS", germanName: "Israel" },
  italy: { code: "IT", germanName: "Italien" },
  jamaica: { code: "JM", germanName: "Jamaika" },
  "jan mayen": { code: "JN", germanName: "Jan Mayen" },
  japan: { code: "JA", germanName: "Japan" },
  "jarvis island": { code: "DQ", germanName: "Jarvisinsel" },
  jersey: { code: "JE", germanName: "Jersey" },
  "johnston atoll": { code: "JQ", germanName: "Johnston-Atoll" },
  jordan: { code: "JO", germanName: "Jordanien" },
  "juan de nova island": { code: "JU", germanName: "Juan de Nova" },
  kazakhstan: { code: "KZ", germanName: "Kasachstan" },
  kenya: { code: "KE", germanName: "Kenia" },
  "kingman reef": { code: "KQ", germanName: "Kingman-Riff" },
  kiribati: { code: "KR", germanName: "Kiribati" },
  kosovo: { code: "KV", germanName: "Kosovo" },
  kuwait: { code: "KU", germanName: "Kuwait" },
  kyrgyzstan: { code: "KG", germanName: "Kirgistan" },
  laos: { code: "LA", germanName: "Laos" },
  latvia: { code: "LG", germanName: "Lettland" },
  lebanon: { code: "LE", germanName: "Libanon" },
  lesotho: { code: "LT", germanName: "Lesotho" },
  liberia: { code: "LI", germanName: "Liberia" },
  libya: { code: "LY", germanName: "Libyen" },
  liechtenstein: { code: "LS", germanName: "Liechtenstein" },
  lithuania: { code: "LH", germanName: "Litauen" },
  luxembourg: { code: "LU", germanName: "Luxemburg" },
  macau: { code: "MC", germanName: "Macau" },
  macedonia: { code: "MK", germanName: "Mazedonien" },
  madagascar: { code: "MA", germanName: "Madagaskar" },
  malawi: { code: "MI", germanName: "Malawi" },
  malaysia: { code: "MY", germanName: "Malaysia" },
  maldives: { code: "MV", germanName: "Malediven" },
  mali: { code: "ML", germanName: "Mali" },
  malta: { code: "MT", germanName: "Malta" },
  "marshall islands": { code: "RM", germanName: "Marshallinseln" },
  martinique: { code: "MB", germanName: "Martinique" },
  mauritania: { code: "MR", germanName: "Mauretanien" },
  mauritius: { code: "MP", germanName: "Mauritius" },
  mayotte: { code: "MF", germanName: "Mayotte" },
  mexico: { code: "MX", germanName: "Mexiko" },
  micronesia: { code: "FM", germanName: "Mikronesien" },
  "midway islands": { code: "MQ", germanName: "Midwayinseln" },
  moldova: { code: "MD", germanName: "Moldawien" },
  monaco: { code: "MN", germanName: "Monaco" },
  mongolia: { code: "MG", germanName: "Mongolei" },
  montenegro: { code: "MJ", germanName: "Montenegro" },
  montserrat: { code: "MH", germanName: "Montserrat" },
  morocco: { code: "MO", germanName: "Marokko" },
  mozambique: { code: "MZ", germanName: "Mosambik" },
  myanmar: { code: "BM", germanName: "Myanmar" },
  namibia: { code: "WA", germanName: "Namibia" },
  nauru: { code: "NR", germanName: "Nauru" },
  "navassa island": { code: "BQ", germanName: "Navassainsel" },
  nepal: { code: "NP", germanName: "Nepal" },
  netherlands: { code: "NL", germanName: "Niederlande" },
  "netherlands antilles": {
    code: "NT",
    germanName: "Niederländische Antillen",
  },
  "new caledonia": { code: "NC", germanName: "Neukaledonien" },
  "new zealand": { code: "NZ", germanName: "Neuseeland" },
  nicaragua: { code: "NU", germanName: "Nicaragua" },
  niger: { code: "NG", germanName: "Niger" },
  nigeria: { code: "NI", germanName: "Nigeria" },
  niue: { code: "NE", germanName: "Niue" },
  "no man's land": { code: "NM", germanName: "Niemandsland" },
  "norfolk island": { code: "NF", germanName: "Norfolkinsel" },
  "north korea": { code: "KN", germanName: "Nordkorea" },
  "northern mariana islands": { code: "CQ", germanName: "Nördliche Marianen" },
  norway: { code: "NO", germanName: "Norwegen" },
  oceans: { code: "OS", germanName: "Ozeane" },
  oman: { code: "MU", germanName: "Oman" },
  pakistan: { code: "PK", germanName: "Pakistan" },
  palau: { code: "PS", germanName: "Palau" },
  "palmyra atoll": { code: "LQ", germanName: "Palmyra-Atoll" },
  panama: { code: "PM", germanName: "Panama" },
  "papua new guinea": { code: "PP", germanName: "Papua-Neuguinea" },
  "paracel islands": { code: "PF", germanName: "Paracelinseln" },
  paraguay: { code: "PA", germanName: "Paraguay" },
  peru: { code: "PE", germanName: "Peru" },
  philippines: { code: "RP", germanName: "Philippinen" },
  "pitcairn islands": { code: "PC", germanName: "Pitcairninseln" },
  poland: { code: "PL", germanName: "Polen" },
  portugal: { code: "PO", germanName: "Portugal" },
  "puerto rico": { code: "RQ", germanName: "Puerto Rico" },
  qatar: { code: "QA", germanName: "Katar" },
  reunion: { code: "RE", germanName: "Réunion" },
  romania: { code: "RO", germanName: "Rumänien" },
  russia: { code: "RS", germanName: "Russland" },
  rwanda: { code: "RW", germanName: "Ruanda" },
  "saint helena": { code: "SH", germanName: "Sankt Helena" },
  "saint kitts and nevis": { code: "SC", germanName: "St. Kitts und Nevis" },
  "saint lucia": { code: "ST", germanName: "St. Lucia" },
  "saint martin": { code: "RN", germanName: "Saint Martin" },
  "saint pierre and miquelon": {
    code: "SB",
    germanName: "Saint-Pierre und Miquelon",
  },
  "saint vincent and the grenadines": {
    code: "VC",
    germanName: "St. Vincent und die Grenadinen",
  },
  "saint-barthelemy island": { code: "TB", germanName: "Saint-Barthélemy" },
  samoa: { code: "WS", germanName: "Samoa" },
  "san marino": { code: "SM", germanName: "San Marino" },
  "sao tome and principe": { code: "TP", germanName: "São Tomé und Príncipe" },
  "saudi arabia": { code: "SA", germanName: "Saudi-Arabien" },
  senegal: { code: "SG", germanName: "Senegal" },
  serbia: { code: "RI", germanName: "Serbien" },
  seychelles: { code: "SE", germanName: "Seychellen" },
  "sierra leone": { code: "SL", germanName: "Sierra Leone" },
  singapore: { code: "SN", germanName: "Singapur" },
  slovenia: { code: "SI", germanName: "Slowenien" },
  "solomon islands": { code: "BP", germanName: "Salomonen" },
  somalia: { code: "SO", germanName: "Somalia" },
  "south africa": { code: "SF", germanName: "Südafrika" },
  "south georgia and the south sandwich islands": {
    code: "SX",
    germanName: "Südgeorgien und die Südlichen Sandwichinseln",
  },
  "south korea": { code: "KS", germanName: "Südkorea" },
  "south sudan": { code: "OD", germanName: "Südsudan" },
  spain: { code: "SP", germanName: "Spanien" },
  "spratly islands": { code: "PG", germanName: "Spratlyinseln" },
  "sri lanka": { code: "CE", germanName: "Sri Lanka" },
  sudan: { code: "SU", germanName: "Sudan" },
  suriname: { code: "NS", germanName: "Suriname" },
  svalbard: { code: "SV", germanName: "Svalbard" },
  swaziland: { code: "WZ", germanName: "Eswatini" },
  sweden: { code: "SW", germanName: "Schweden" },
  switzerland: { code: "SZ", germanName: "Schweiz" },
  syria: { code: "SY", germanName: "Syrien" },
  taiwan: { code: "TW", germanName: "Taiwan" },
  tajikistan: { code: "TI", germanName: "Tadschikistan" },
  tanzania: { code: "TZ", germanName: "Tansania" },
  thailand: { code: "TH", germanName: "Thailand" },
  togo: { code: "TO", germanName: "Togo" },
  tokelau: { code: "TL", germanName: "Tokelau" },
  tonga: { code: "TN", germanName: "Tonga" },
  "trinidad and tobago": { code: "TD", germanName: "Trinidad und Tobago" },
  "tromelin island": { code: "TE", germanName: "Tromelin" },
  tunisia: { code: "TS", germanName: "Tunesien" },
  turkey: { code: "TU", germanName: "Türkei" },
  turkmenistan: { code: "TX", germanName: "Turkmenistan" },
  "turks and caicos islands": {
    code: "TK",
    germanName: "Turks- und Caicosinseln",
  },
  tuvalu: { code: "TV", germanName: "Tuvalu" },
  uganda: { code: "UG", germanName: "Uganda" },
  ukraine: { code: "UP", germanName: "Ukraine" },
  "undersea features": { code: "UF", germanName: "Unterseeische Merkmale" },
  "undesignated sovereignty": {
    code: "UU",
    germanName: "Unbestimmte Souveränität",
  },
  "united arab emirates": {
    code: "AE",
    germanName: "Vereinigte Arabische Emirate",
  },
  "united kingdom": { code: "UK", germanName: "Vereinigtes Königreich" },
  "united states": { code: "US", germanName: "Vereinigte Staaten" },
  uruguay: { code: "UY", germanName: "Uruguay" },
  uzbekistan: { code: "UZ", germanName: "Usbekistan" },
  vanuatu: { code: "NH", germanName: "Vanuatu" },
  "vatican city": { code: "VT", germanName: "Vatikanstadt" },
  venezuela: { code: "VE", germanName: "Venezuela" },
  "vietnam, democratic republic of": {
    code: "VM",
    germanName: "Vietnam, Demokratische Republik",
  },
  "virgin islands": { code: "VQ", germanName: "Jungferninseln" },
  "wake island": { code: "WQ", germanName: "Wakeinsel" },
  "wallis and futuna": { code: "WF", germanName: "Wallis und Futuna" },
  "west bank": { code: "WE", germanName: "Westjordanland" },
  "western sahara": { code: "WI", germanName: "Westsahara" },
  yemen: { code: "YM", germanName: "Jemen" },
  zambia: { code: "ZA", germanName: "Sambia" },
  zimbabwe: { code: "ZI", germanName: "Simbabwe" },
};

export function getGermanCountryName(englishName: string): string | null {
  const key = englishName.toLowerCase().trim();

  if (key in FIPS_CODES) {
    return FIPS_CODES[key].germanName;
  }

  // Handle common variations
  const normalizedKey = normalizeCountryName(key);
  if (normalizedKey in FIPS_CODES) {
    return FIPS_CODES[normalizedKey].germanName;
  }

  return null;
}

export function getCountryCode(englishName: string): string | null {
  const key = englishName.toLowerCase().trim();

  if (key in FIPS_CODES) {
    return FIPS_CODES[key].code;
  }

  const normalizedKey = normalizeCountryName(key);
  if (normalizedKey in FIPS_CODES) {
    return FIPS_CODES[normalizedKey].code;
  }

  return null;
}

function normalizeCountryName(name: string): string {
  // Entferne Satzzeichen für bessere Übereinstimmung
  let normalized = name.replace(/[',.]/g, "");

  // Handle spezielle Fälle
  if (
    normalized.includes("ivory coast") ||
    normalized.includes("cote divoire")
  ) {
    return "cote d'ivoire";
  }

  if (normalized.includes("czech")) {
    if (normalized.includes("republic")) {
      return "czech republic";
    }
    if (normalized.includes("slovakia")) {
      return "czechoslovakia";
    }
  }

  if (normalized.includes("korea")) {
    if (normalized.includes("north") || normalized.includes("democratic")) {
      return "north korea";
    }
    if (normalized.includes("south") || normalized.includes("republic")) {
      return "south korea";
    }
  }

  if (normalized.includes("congo")) {
    if (normalized.includes("democratic") || normalized.includes("drc")) {
      return "democratic republic of the congo";
    }
    return "congo";
  }

  // Versuche Übereinstimmung durch Teilstrings
  for (const key in FIPS_CODES) {
    const cleanKey = key.replace(/[',.]/g, "");
    if (cleanKey.includes(normalized) || normalized.includes(cleanKey)) {
      return key;
    }
  }

  return normalized;
}

export function getAllCountriesInFormat(
  sortBy: "german" | "code" = "german",
): Array<{ code: string; name: string }> {
  const result: Array<{ code: string; name: string }> = [];

  for (const info of Object.values(FIPS_CODES)) {
    result.push({
      code: info.code,
      name: info.germanName,
    });
  }

  // Sortierung
  if (sortBy === "german") {
    result.sort((a, b) => a.name.localeCompare(b.name, "de"));
  } else if (sortBy === "code") {
    result.sort((a, b) => a.code.localeCompare(b.code));
  }

  return result;
}
