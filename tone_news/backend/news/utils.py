import re
import time
import requests
from urllib.parse import urlparse
from deep_translator import GoogleTranslator
from deep_translator.exceptions import RequestError
from nltk.tokenize import sent_tokenize
from collections import defaultdict
from langdetect import detect as detect_language
from .models import GoogleTranslateConfig
from fuzzywuzzy import fuzz
from ninja.errors import HttpError


FIPS_CODES = {
    "AF": ("Afghanistan", "Afghanistan"),
    "AX": ("Akrotiri Sovereign Base Area", "Akrotiri Sovereign Base Area"),
    "AL": ("Albania", "Albanien"),
    "AG": ("Algeria", "Algerien"),
    "AQ": ("American Samoa", "Amerikanisch-Samoa"),
    "AN": ("Andorra", "Andorra"),
    "AO": ("Angola", "Angola"),
    "AV": ("Anguilla", "Anguilla"),
    "AY": ("Antarctica", "Antarktis"),
    "AC": ("Antigua and Barbuda", "Antigua und Barbuda"),
    "AR": ("Argentina", "Argentinien"),
    "AM": ("Armenia", "Armenien"),
    "AA": ("Aruba", "Aruba"),
    "AT": ("Ashmore and Cartier Islands", "Ashmore- und Cartierinseln"),
    "AS": ("Australia", "Australien"),
    "AU": ("Austria", "Österreich"),
    "AJ": ("Azerbaijan", "Aserbaidschan"),
    "BF": ("Bahamas, The", "Bahamas"),
    "BA": ("Bahrain", "Bahrain"),
    "FQ": ("Baker Island", "Bakerinsel"),
    "BG": ("Bangladesh", "Bangladesch"),
    "BB": ("Barbados", "Barbados"),
    "BS": ("Bassas da India", "Bassas da India"),
    "BO": ("Belarus", "Weißrussland"),
    "BE": ("Belgium", "Belgien"),
    "BH": ("Belize", "Belize"),
    "BN": ("Benin", "Benin"),
    "BD": ("Bermuda", "Bermuda"),
    "BT": ("Bhutan", "Bhutan"),
    "BL": ("Bolivia", "Bolivien"),
    "BK": ("Bosnia-Herzegovina", "Bosnien und Herzegowina"),
    "BC": ("Botswana", "Botswana"),
    "BV": ("Bouvet Island", "Bouvetinsel"),
    "BR": ("Brazil", "Brasilien"),
    "IO": (
        "British Indian Ocean Territory",
        "Britisches Territorium im Indischen Ozean",
    ),
    "VI": ("British Virgin Islands", "Britische Jungferninseln"),
    "BX": ("Brunei", "Brunei"),
    "BU": ("Bulgaria", "Bulgarien"),
    "UV": ("Burkina Faso", "Burkina Faso"),
    "BY": ("Burundi", "Burundi"),
    "CB": ("Cambodia", "Kambodscha"),
    "CM": ("Cameroon", "Kamerun"),
    "CA": ("Canada", "Kanada"),
    "CV": ("Cape Verde", "Kap Verde"),
    "CJ": ("Cayman Islands", "Kaimaninseln"),
    "CT": ("Central African Republic", "Zentralafrikanische Republik"),
    "CD": ("Chad", "Tschad"),
    "CI": ("Chile", "Chile"),
    "CH": ("China", "China"),
    "KT": ("Christmas Island", "Weihnachtsinsel"),
    "IP": ("Clipperton Island", "Clippertoninsel"),
    "CK": ("Cocos Keeling Islands", "Kokosinseln"),
    "CO": ("Colombia", "Kolumbien"),
    "CN": ("Comoros", "Komoren"),
    "CF": ("Congo", "Kongo"),
    "CW": ("Cook Islands", "Cookinseln"),
    "CR": ("Coral Sea Islands", "Korallenmeerinseln"),
    "CS": ("Costa Rica", "Costa Rica"),
    "IV": ("Cote d'Ivoire", "Elfenbeinküste"),
    "HR": ("Croatia", "Kroatien"),
    "CU": ("Cuba", "Kuba"),
    "CY": ("Cyprus", "Zypern"),
    "EZ": ("Czech Republic", "Tschechische Republik"),
    "LO": ("Czechoslovakia", "Tschechoslowakei"),
    "CG": ("Democratic Republic of the Congo", "Demokratische Republik Kongo"),
    "DA": ("Denmark", "Dänemark"),
    "DX": ("Dhekelia Sovereign Base Area", "Dhekelia"),
    "DJ": ("Djibouti", "Dschibuti"),
    "DO": ("Dominica", "Dominica"),
    "DR": ("Dominican Republic", "Dominikanische Republik"),
    "TT": ("East Timor", "Osttimor"),
    "EC": ("Ecuador", "Ecuador"),
    "EG": ("Egypt", "Ägypten"),
    "ES": ("El Salvador", "El Salvador"),
    "GV": ("Equatorial Guinea", "Äquatorialguinea"),
    "EK": ("Equatorial Guinea", "Äquatorialguinea"),
    "ER": ("Eritrea", "Eritrea"),
    "EN": ("Estonia", "Estland"),
    "ET": ("Ethiopia", "Äthiopien"),
    "PJ": (
        "Etorofu, Habomai, Kunashiri and Shikotan Islands",
        "Etorofu, Habomai, Kunashiri und Shikotan",
    ),
    "EU": ("Europa Island", "Europainsel"),
    "FK": ("Falkland Islands Islas Malvinas", "Falklandinseln"),
    "FO": ("Faroe Islands", "Färöer"),
    "FJ": ("Fiji", "Fidschi"),
    "FI": ("Finland", "Finnland"),
    "FR": ("France", "Frankreich"),
    "FG": ("French Guiana", "Französisch-Guayana"),
    "FP": ("French Polynesia", "Französisch-Polynesien"),
    "FS": (
        "French Southern and Antarctic Lands",
        "Französisch-Süd- und Antarktisgebiete",
    ),
    "GB": ("Gabon", "Gabon"),
    "GA": ("Gambia", "Gambia"),
    "GZ": ("Gaza Strip", "Gaza-Streifen"),
    "GG": ("Georgia", "Georgien"),
    "GM": ("Germany", "Deutschland"),
    "GH": ("Ghana", "Ghana"),
    "GI": ("Gibraltar", "Gibraltar"),
    "GO": ("Glorioso Islands", "Glorioso-Inseln"),
    "GR": ("Greece", "Griechenland"),
    "GL": ("Greenland", "Grönland"),
    "GJ": ("Grenada", "Grenada"),
    "GP": ("Guadeloupe", "Guadeloupe"),
    "GQ": ("Guam", "Guam"),
    "GT": ("Guatemala", "Guatemala"),
    "GK": ("Guernsey", "Guernsey"),
    "PU": ("Guinea-Bissau", "Guinea-Bissau"),
    "GY": ("Guyana", "Guyana"),
    "HA": ("Haiti", "Haiti"),
    "HM": ("Heard Island and McDonald Islands", "Heard- und McDonaldinseln"),
    "HO": ("Honduras", "Honduras"),
    "HK": ("Hong Kong", "Hongkong"),
    "HQ": ("Howland Island", "Howlandinsel"),
    "HU": ("Hungary", "Ungarn"),
    "IC": ("Iceland", "Island"),
    "IN": ("India", "Indien"),
    "ID": ("Indonesia", "Indonesien"),
    "IR": ("Iran", "Iran"),
    "IZ": ("Iraq", "Irak"),
    "EI": ("Ireland", "Irland"),
    "IM": ("Isle of Man", "Isle of Man"),
    "IS": ("Israel", "Israel"),
    "IT": ("Italy", "Italien"),
    "JM": ("Jamaica", "Jamaika"),
    "JN": ("Jan Mayen", "Jan Mayen"),
    "JA": ("Japan", "Japan"),
    "DQ": ("Jarvis Island", "Jarvisinsel"),
    "JE": ("Jersey", "Jersey"),
    "JQ": ("Johnston Atoll", "Johnston-Atoll"),
    "JO": ("Jordan", "Jordanien"),
    "JU": ("Juan de Nova Island", "Juan de Nova"),
    "KZ": ("Kazakhstan", "Kasachstan"),
    "KE": ("Kenya", "Kenia"),
    "KQ": ("Kingman Reef", "Kingman-Riff"),
    "KR": ("Kiribati", "Kiribati"),
    "KV": ("Kosovo", "Kosovo"),
    "KU": ("Kuwait", "Kuwait"),
    "KG": ("Kyrgyzstan", "Kirgistan"),
    "LA": ("Laos", "Laos"),
    "LG": ("Latvia", "Lettland"),
    "LE": ("Lebanon", "Libanon"),
    "LT": ("Lesotho", "Lesotho"),
    "LI": ("Liberia", "Liberia"),
    "LY": ("Libya", "Libyen"),
    "LS": ("Liechtenstein", "Liechtenstein"),
    "LH": ("Lithuania", "Litauen"),
    "LU": ("Luxembourg", "Luxemburg"),
    "MC": ("Macau", "Macau"),
    "MK": ("Macedonia", "Mazedonien"),
    "MA": ("Madagascar", "Madagaskar"),
    "MI": ("Malawi", "Malawi"),
    "MY": ("Malaysia", "Malaysia"),
    "MV": ("Maldives", "Malediven"),
    "ML": ("Mali", "Mali"),
    "MT": ("Malta", "Malta"),
    "RM": ("Marshall Islands", "Marshallinseln"),
    "MB": ("Martinique", "Martinique"),
    "MR": ("Mauritania", "Mauretanien"),
    "MP": ("Mauritius", "Mauritius"),
    "MF": ("Mayotte", "Mayotte"),
    "MX": ("Mexico", "Mexiko"),
    "FM": ("Micronesia", "Mikronesien"),
    "MQ": ("Midway Islands", "Midwayinseln"),
    "MD": ("Moldova", "Moldawien"),
    "MN": ("Monaco", "Monaco"),
    "MG": ("Mongolia", "Mongolei"),
    "MJ": ("Montenegro", "Montenegro"),
    "MH": ("Montserrat", "Montserrat"),
    "MO": ("Morocco", "Marokko"),
    "MZ": ("Mozambique", "Mosambik"),
    "BM": ("Myanmar", "Myanmar"),
    "WA": ("Namibia", "Namibia"),
    "NR": ("Nauru", "Nauru"),
    "BQ": ("Navassa Island", "Navassainsel"),
    "NP": ("Nepal", "Nepal"),
    "NL": ("Netherlands", "Niederlande"),
    "NT": ("Netherlands Antilles", "Niederländische Antillen"),
    "NC": ("New Caledonia", "Neukaledonien"),
    "NZ": ("New Zealand", "Neuseeland"),
    "NU": ("Nicaragua", "Nicaragua"),
    "NG": ("Niger", "Niger"),
    "NI": ("Nigeria", "Nigeria"),
    "NE": ("Niue", "Niue"),
    "NM": ("No Man's Land", "Niemandsland"),
    "NF": ("Norfolk Island", "Norfolkinsel"),
    "KN": ("North Korea", "Nordkorea"),
    "CQ": ("Northern Mariana Islands", "Nördliche Marianen"),
    "NO": ("Norway", "Norwegen"),
    "OS": ("Oceans", "Ozeane"),
    "MU": ("Oman", "Oman"),
    "PK": ("Pakistan", "Pakistan"),
    "PS": ("Palau", "Palau"),
    "LQ": ("Palmyra Atoll", "Palmyra-Atoll"),
    "PM": ("Panama", "Panama"),
    "PP": ("Papua New Guinea", "Papua-Neuguinea"),
    "PF": ("Paracel Islands", "Paracelinseln"),
    "PA": ("Paraguay", "Paraguay"),
    "PE": ("Peru", "Peru"),
    "RP": ("Philippines", "Philippinen"),
    "PC": ("Pitcairn Islands", "Pitcairninseln"),
    "PL": ("Poland", "Polen"),
    "PO": ("Portugal", "Portugal"),
    "RQ": ("Puerto Rico", "Puerto Rico"),
    "QA": ("Qatar", "Katar"),
    "RE": ("Reunion", "Réunion"),
    "RO": ("Romania", "Rumänien"),
    "RS": ("Russia", "Russland"),
    "RW": ("Rwanda", "Ruanda"),
    "SH": ("Saint Helena", "Sankt Helena"),
    "SC": ("Saint Kitts and Nevis", "St. Kitts und Nevis"),
    "ST": ("Saint Lucia", "St. Lucia"),
    "RN": ("Saint Martin", "Saint Martin"),
    "SB": ("Saint Pierre and Miquelon", "Saint-Pierre und Miquelon"),
    "VC": ("Saint Vincent and the Grenadines", "St. Vincent und die Grenadinen"),
    "TB": ("Saint-Barthelemy Island", "Saint-Barthélemy"),
    "WS": ("Samoa", "Samoa"),
    "SM": ("San Marino", "San Marino"),
    "TP": ("Sao Tome and Principe", "São Tomé und Príncipe"),
    "SA": ("Saudi Arabia", "Saudi-Arabien"),
    "SG": ("Senegal", "Senegal"),
    "RI": ("Serbia", "Serbien"),
    "SE": ("Seychelles", "Seychellen"),
    "SL": ("Sierra Leone", "Sierra Leone"),
    "SN": ("Singapore", "Singapur"),
    "SI": ("Slovenia", "Slowenien"),
    "BP": ("Solomon Islands", "Salomonen"),
    "SO": ("Somalia", "Somalia"),
    "SF": ("South Africa", "Südafrika"),
    "SX": (
        "South Georgia and the South Sandwich Islands",
        "Südgeorgien und die Südlichen Sandwichinseln",
    ),
    "KS": ("South Korea", "Südkorea"),
    "OD": ("South Sudan", "Südsudan"),
    "SP": ("Spain", "Spanien"),
    "PG": ("Spratly Islands", "Spratlyinseln"),
    "CE": ("Sri Lanka", "Sri Lanka"),
    "SU": ("Sudan", "Sudan"),
    "NS": ("Suriname", "Suriname"),
    "SV": ("Svalbard", "Svalbard"),
    "WZ": ("Swaziland", "Eswatini"),
    "SW": ("Sweden", "Schweden"),
    "SZ": ("Switzerland", "Schweiz"),
    "SY": ("Syria", "Syrien"),
    "TW": ("Taiwan", "Taiwan"),
    "TI": ("Tajikistan", "Tadschikistan"),
    "TZ": ("Tanzania", "Tansania"),
    "TH": ("Thailand", "Thailand"),
    "TO": ("Togo", "Togo"),
    "TL": ("Tokelau", "Tokelau"),
    "TN": ("Tonga", "Tonga"),
    "TD": ("Trinidad and Tobago", "Trinidad und Tobago"),
    "TE": ("Tromelin Island", "Tromelin"),
    "TS": ("Tunisia", "Tunesien"),
    "TU": ("Turkey", "Türkei"),
    "TX": ("Turkmenistan", "Turkmenistan"),
    "TK": ("Turks and Caicos Islands", "Turks- und Caicosinseln"),
    "TV": ("Tuvalu", "Tuvalu"),
    "UG": ("Uganda", "Uganda"),
    "UP": ("Ukraine", "Ukraine"),
    "UF": ("Undersea Features", "Unterseeische Merkmale"),
    "UU": ("Undesignated Sovereignty", "Unbestimmte Souveränität"),
    "AE": ("United Arab Emirates", "Vereinigte Arabische Emirate"),
    "UK": ("United Kingdom", "Vereinigtes Königreich"),
    "US": ("United States", "Vereinigte Staaten"),
    "UY": ("Uruguay", "Uruguay"),
    "UZ": ("Uzbekistan", "Usbekistan"),
    "NH": ("Vanuatu", "Vanuatu"),
    "VT": ("Vatican City", "Vatikanstadt"),
    "VE": ("Venezuela", "Venezuela"),
    "VM": ("Vietnam, Democratic Republic of", "Vietnam, Demokratische Republik"),
    "VQ": ("Virgin Islands", "Jungferninseln"),
    "WQ": ("Wake Island", "Wakeinsel"),
    "WF": ("Wallis and Futuna", "Wallis und Futuna"),
    "WE": ("West Bank", "Westjordanland"),
    "WI": ("Western Sahara", "Westsahara"),
    "YM": ("Yemen", "Jemen"),
    "ZA": ("Zambia", "Sambia"),
    "ZI": ("Zimbabwe", "Simbabwe"),
}

LANGUAGE_CODES = {
    # ISO 639-1
    "af": ("Afrikaans", "Afrikaans"),
    "sq": ("Albanian", "Albanisch"),
    "ar": ("Arabic", "Arabisch"),
    "hy": ("Armenian", "Armenisch"),
    "az": ("Azerbaijani", "Aserbaidschanisch"),
    "bn": ("Bengali", "Bengalisch"),
    "bs": ("Bosnian", "Bosnisch"),
    "bg": ("Bulgarian", "Bulgarisch"),
    "ca": ("Catalan", "Katalanisch"),
    "zh": ("Chinese (Simplified)", "Chinesisch (vereinfacht)"),
    "zh-cn": ("Chinese (Simplified)", "Chinesisch (vereinfacht)"),
    "zh-hans": ("Chinese (Simplified)", "Chinesisch (vereinfacht)"),
    "zh-tw": ("Chinese (Traditional)", "Chinesisch (traditionell)"),
    "zh-hant": ("Chinese (Traditional)", "Chinesisch (traditionell)"),
    "hr": ("Croatian", "Kroatisch"),
    "cs": ("Czech", "Tschechisch"),
    "da": ("Danish", "Dänisch"),
    "nl": ("Dutch", "Niederländisch"),
    "en": ("English", "Englisch"),
    "et": ("Estonian", "Estnisch"),
    "fi": ("Finnish", "Finnisch"),
    "fr": ("French", "Französisch"),
    "gl": ("Galician", "Galizisch"),
    "ka": ("Georgian", "Georgisch"),
    "de": ("German", "Deutsch"),
    "el": ("Greek", "Griechisch"),
    "gu": ("Gujarati", "Gujarati"),
    "he": ("Hebrew", "Hebräisch"),
    "hi": ("Hindi", "Hindi"),
    "hu": ("Hungarian", "Ungarisch"),
    "is": ("Icelandic", "Isländisch"),
    "id": ("Indonesian", "Indonesisch"),
    "it": ("Italian", "Italienisch"),
    "ja": ("Japanese", "Japanisch"),
    "kn": ("Kannada", "Kannada"),
    "kk": ("Kazakh", "Kasachisch"),
    "ko": ("Korean", "Koreanisch"),
    "lv": ("Latvian", "Lettisch"),
    "lt": ("Lithuanian", "Litauisch"),
    "mk": ("Macedonian", "Mazedonisch"),
    "ms": ("Malay", "Malaiisch"),
    "ml": ("Malayalam", "Malayalam"),
    "mr": ("Marathi", "Marathi"),
    "mn": ("Mongolian", "Mongolisch"),
    "ne": ("Nepali", "Nepalesisch"),
    "no": ("Norwegian", "Norwegisch"),
    "nn": ("Norwegian Nynorsk", "Norwegisch Nynorsk"),
    "fa": ("Persian", "Persisch"),
    "pl": ("Polish", "Polnisch"),
    "pt": ("Portuguese", "Portugiesisch"),
    "pa": ("Punjabi", "Punjabi"),
    "ro": ("Romanian", "Rumänisch"),
    "ru": ("Russian", "Russisch"),
    "sr": ("Serbian", "Serbisch"),
    "si": ("Sinhalese", "Singhalesisch"),
    "sk": ("Slovak", "Slowakisch"),
    "sl": ("Slovenian", "Slowenisch"),
    "so": ("Somali", "Somalisch"),
    "es": ("Spanish", "Spanisch"),
    "sw": ("Swahili", "Suaheli"),
    "sv": ("Swedish", "Schwedisch"),
    "ta": ("Tamil", "Tamil"),
    "te": ("Telugu", "Telugu"),
    "th": ("Thai", "Thai"),
    "bo": ("Tibetan", "Tibetisch"),
    "tr": ("Turkish", "Türkisch"),
    "uk": ("Ukrainian", "Ukrainisch"),
    "ur": ("Urdu", "Urdu"),
    "vi": ("Vietnamese", "Vietnamesisch"),
    # ISO 639-3
    "afr": ("Afrikaans", "Afrikaans"),
    "sqi": ("Albanian", "Albanisch"),
    "ara": ("Arabic", "Arabisch"),
    "hye": ("Armenian", "Armenisch"),
    "aze": ("Azerbaijani", "Aserbaidschanisch"),
    "ben": ("Bengali", "Bengalisch"),
    "bos": ("Bosnian", "Bosnisch"),
    "bul": ("Bulgarian", "Bulgarisch"),
    "cat": ("Catalan", "Katalanisch"),
    "zho": ("Chinese (Simplified)", "Chinesisch (vereinfacht)"),
    "hrv": ("Croatian", "Kroatisch"),
    "ces": ("Czech", "Tschechisch"),
    "dan": ("Danish", "Dänisch"),
    "nld": ("Dutch", "Niederländisch"),
    "eng": ("English", "Englisch"),
    "est": ("Estonian", "Estnisch"),
    "fin": ("Finnish", "Finnisch"),
    "fra": ("French", "Französisch"),
    "glg": ("Galician", "Galizisch"),
    "kat": ("Georgian", "Georgisch"),
    "deu": ("German", "Deutsch"),
    "ell": ("Greek", "Griechisch"),
    "guj": ("Gujarati", "Gujarati"),
    "heb": ("Hebrew", "Hebräisch"),
    "hin": ("Hindi", "Hindi"),
    "hun": ("Hungarian", "Ungarisch"),
    "isl": ("Icelandic", "Isländisch"),
    "ind": ("Indonesian", "Indonesisch"),
    "ita": ("Italian", "Italienisch"),
    "jpn": ("Japanese", "Japanisch"),
    "kan": ("Kannada", "Kannada"),
    "kaz": ("Kazakh", "Kasachisch"),
    "kor": ("Korean", "Koreanisch"),
    "lav": ("Latvian", "Lettisch"),
    "lit": ("Lithuanian", "Litauisch"),
    "mkd": ("Macedonian", "Mazedonisch"),
    "msa": ("Malay", "Malaiisch"),
    "mal": ("Malayalam", "Malayalam"),
    "mar": ("Marathi", "Marathi"),
    "mon": ("Mongolian", "Mongolisch"),
    "nep": ("Nepali", "Nepalesisch"),
    "nor": ("Norwegian", "Norwegisch"),
    "nno": ("Norwegian Nynorsk", "Norwegisch Nynorsk"),
    "fas": ("Persian", "Persisch"),
    "pol": ("Polish", "Polnisch"),
    "por": ("Portuguese", "Portugiesisch"),
    "pan": ("Punjabi", "Punjabi"),
    "ron": ("Romanian", "Rumänisch"),
    "rus": ("Russian", "Russisch"),
    "srp": ("Serbian", "Serbisch"),
    "sin": ("Sinhalese", "Singhalesisch"),
    "slk": ("Slovak", "Slowakisch"),
    "slv": ("Slovenian", "Slowenisch"),
    "som": ("Somali", "Somalisch"),
    "spa": ("Spanish", "Spanisch"),
    "swa": ("Swahili", "Suaheli"),
    "swe": ("Swedish", "Schwedisch"),
    "tam": ("Tamil", "Tamil"),
    "tel": ("Telugu", "Telugu"),
    "tha": ("Thai", "Thai"),
    "bod": ("Tibetan", "Tibetisch"),
    "tur": ("Turkish", "Türkisch"),
    "ukr": ("Ukrainian", "Ukrainisch"),
    "urd": ("Urdu", "Urdu"),
    "vie": ("Vietnamese", "Vietnamesisch"),
}

TRANSLATIONS_DELIMITER = "|||"


def format_datetime(dt):
    return dt.strftime("%Y%m%d%H%M%S")


def is_language_code(language):
    return language in LANGUAGE_CODES


def get_verbose_language(lang_code, is_german_translation=False):
    is_code = is_language_code(lang_code)
    if not is_code:
        return lang_code.lower()

    translations = LANGUAGE_CODES.get(lang_code)
    if translations is None:
        raise ValueError(f"Language Code {lang_code} is not mapped.")
    return translations[int(is_german_translation)].lower()


def build_gdelt_query(
    keywords: str = "",
    tone: int = None,
    is_tone_absolute: bool = False,
    tone_operator: str = ">",
    source_country: str = None,
    source_language: str = None,
    extra: str = "",
) -> str:
    query = keywords.strip() if keywords else ""
    if query:
        query = google_translate(query, "auto", "eng")

    if tone is not None:
        tone_keyword = "toneabs" if is_tone_absolute else "tone"
        if tone_operator in [">", "<"]:
            query += f" {tone_keyword}{tone_operator}{tone}"
        elif tone_operator == "=":
            query += f" {tone_keyword}>{tone} {tone_keyword}<{tone}"
        else:
            raise ValueError(
                "Ungültiger tone_operator. Nur '>', '<' oder '=' sind erlaubt."
            )

    if source_country:
        query += f" sourcecountry:{source_country}"

    if source_language:
        query += f" sourcelang:{source_language}"

    if extra:
        query += f" {extra}"

    return query


def google_translate(text, src_lang, tgt_lang, delimiter_mode=False):
    language_source = get_verbose_language(src_lang)
    language_target = get_verbose_language(tgt_lang)

    config, _ = GoogleTranslateConfig.objects.get_or_create(
        language_source=language_source, language_target=language_target
    )
    chunk_size = config.allowed_characters_limit

    translator = GoogleTranslator(
        source=language_source,
        target=language_target,
    )

    chunk_function = _chunk_by_delimiter if delimiter_mode else _chunk_by_sentences
    successful_translation = False
    while not successful_translation:
        chunks = []
        for i, chunk in enumerate(chunk_function(text, chunk_size), 1):
            try:
                translated_chunk = translator.translate(chunk)
                successful_translation = True
                if chunk_size != config.allowed_characters_limit:
                    config.set_allowed_character_limit(chunk_size)
                chunks.append(translated_chunk)
                time.sleep(0.05)
            except RequestError:
                chunk_size -= 250
                if chunk_size <= 0:
                    raise
                time.sleep(0.5)
                break

    translated_full = (
        TRANSLATIONS_DELIMITER.join(chunks) if delimiter_mode else " ".join(chunks)
    )
    return translated_full


def _chunk_by_sentences(text, max_size):

    sentences = sent_tokenize(text)
    current = []
    current_len = 0

    for sent in sentences:
        sent_len = len(sent)
        if current_len + sent_len > max_size and current:
            yield " ".join(current)
            current = [sent]
            current_len = sent_len
        else:
            current.append(sent)
            current_len += sent_len + 1

    if current:
        yield " ".join(current)


def _chunk_by_delimiter(text, max_size):
    parts = text.split(TRANSLATIONS_DELIMITER)
    delimiter_len = len(TRANSLATIONS_DELIMITER)
    current = []
    current_len = 0

    for part in parts:
        part_len = len(part)
        if current_len + part_len + delimiter_len > max_size and current:
            yield TRANSLATIONS_DELIMITER.join(current)
            current = [part]
            current_len = part_len
        else:
            current.append(part)
            current_len += part_len + delimiter_len

    if current:
        yield TRANSLATIONS_DELIMITER.join(current)


def translate_article_titles(articles, tgt_lang):
    articles_by_lang = defaultdict(list)
    for article in articles:
        article_language = article.get("language")

        if article_language is None:
            article_language = detect_language(article["title"])
            article["language"] = get_verbose_language(article_language)
        elif article_language.lower() == "chinese":
            article_language = "chinese (simplified)"

        articles_by_lang[article_language].append(article)

    for language, articles in articles_by_lang.items():
        titles = TRANSLATIONS_DELIMITER.join(
            [
                article["title"].replace(TRANSLATIONS_DELIMITER, "")
                for article in articles
            ]
        )
        translated_titles_string = google_translate(
            titles, src_lang=language, tgt_lang=tgt_lang, delimiter_mode=True
        )
        translated_titles_list = translated_titles_string.split(TRANSLATIONS_DELIMITER)
        for translated_title, article in zip(translated_titles_list, articles):
            article["title_translated"] = translated_title


def filter_similar_articles_fuzzy(articles, similarity_threshold=90):
    if not articles:
        return []

    def normalize_title(title):
        title = title.lower()
        title = re.sub(r"[^\w\s]", "", title)
        return re.sub(r"\s+", " ", title).strip()

    kept_articles = []
    normalized_titles = []

    for article in articles:
        current_title = article["title"]
        normalized_current = normalize_title(current_title)

        is_similar = False
        for kept_title in normalized_titles:
            similarity = fuzz.token_sort_ratio(normalized_current, kept_title)
            if similarity >= similarity_threshold:
                is_similar = True
                break

        if not is_similar:
            kept_articles.append(article)
            normalized_titles.append(normalized_current)

    return kept_articles


def make_request_with_retry(
    url: str,
    params: dict,
    max_retries: int = 2,
    delay_seconds: int = 5,
    timeout_seconds: int = 10,
) -> requests.Response:
    last_exception = None

    for attempt in range(max_retries):
        try:
            response = requests.get(url, params=params, timeout=timeout_seconds)

            if response.status_code == 200:
                return response
            else:
                last_exception = HttpError(
                    response.status_code,
                    f"HTTP error {response.status_code}: {response.text[:100]}",
                )

        except requests.exceptions.Timeout as e:
            last_exception = HttpError(
                504,
                f"Request timeout after {timeout_seconds}s (attempt {attempt + 1}/{max_retries})",
            )
        except requests.exceptions.RequestException as e:
            last_exception = HttpError(
                503, f"Request failed: {str(e)} (attempt {attempt + 1}/{max_retries})"
            )

        if attempt < max_retries - 1:
            time.sleep(delay_seconds)

    raise last_exception


def parse_domain_from_url(url):
    parsed_url = urlparse(url)

    hostname = parsed_url.hostname

    if not hostname:
        return None

    hostname = re.sub(r"^www\.", "", hostname)

    return hostname


def get_domains_for_articles(articles):
    for article in articles:
        url = article.get("url")
        if url:
            domain = parse_domain_from_url(url)
            article["domain"] = domain
