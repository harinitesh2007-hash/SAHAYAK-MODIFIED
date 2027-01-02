"""Multilingual normalization and structured extraction for SAHAYAK.

Handles bare names and bare numbers in:
- English (en)
- Hindi (hi - Devanagari & romanized)
- Malayalam (ml - Malayalam script & romanized)
- Tamil (ta - Tamil script & romanized)
- Telugu (te - Telugu script & romanized)
- Kannada (kn - Kannada script & romanized)
"""

import re
from typing import Optional, Dict, Any, Tuple

# Native Indic digits -> ASCII 0-9
INDIC_DIGIT_TABLES = [
    ("०१२३४५६७८९", "hi"),  # Devanagari
    ("൦൧൨൩൪൫൬൭൮൯", "ml"),  # Malayalam
    ("௦௧௨௩௪௫௬௭௮௯", "ta"),  # Tamil
    ("౦౧౨౩౪౫౬౭౮౯", "te"),  # Telugu
    ("೦೧೨೩೪೫೬೭೮೯", "kn"),  # Kannada
]

DIGIT_TRANS_MAP: Dict[int, str] = {}
for digits_str, _lang in INDIC_DIGIT_TABLES:
    for idx, ch in enumerate(digits_str):
        DIGIT_TRANS_MAP[ord(ch)] = str(idx)

# Single-digit spoken words across languages (native + romanized)
SINGLE_DIGIT_WORDS: Dict[str, str] = {
    # English
    "zero": "0", "oh": "0", "o": "0", "one": "1", "two": "2", "three": "3",
    "four": "4", "five": "5", "six": "6", "seven": "7", "eight": "8", "nine": "9",
    # Hindi (Devanagari)
    "शून्य": "0", "सिफर": "0", "जीरो": "0", "एक": "1", "दो": "2", "तीन": "3",
    "चार": "4", "पांच": "5", "पाँच": "5", "छह": "6", "छः": "6", "छे": "6",
    "सात": "7", "आठ": "8", "नौ": "9",
    # Hindi (romanized)
    "shunya": "0", "ek": "1", "do": "2", "teen": "3", "char": "4", "chaar": "4",
    "paanch": "5", "panch": "5", "chhe": "6", "che": "6", "chhah": "6",
    "saat": "7", "sat": "7", "aath": "8", "ath": "8", "nau": "9",
    # Malayalam (native)
    "പൂജ്യം": "0", "ഒന്ന്": "1", "രണ്ട്": "2", "മൂന്ന്": "3", "നാല്": "4",
    "അഞ്ച്": "5", "ആറ്": "6", "ഏഴ്": "7", "എട്ട്": "8", "ഒമ്പത്": "9", "ഒൻപത്": "9",
    # Malayalam (romanized)
    "poojyam": "0", "onnu": "1", "randu": "2", "moonnu": "3", "naalu": "4",
    "anchu": "5", "aaru": "6", "ezhu": "7", "ettu": "8", "ombathu": "9", "onpathu": "9",
    # Tamil (native)
    "பூஜ்ஜியம்": "0", "பூஜ்யம்": "0", "சுழியம்": "0", "ஒன்று": "1", "ஒன்னு": "1",
    "இரண்டு": "2", "ரெண்டு": "2", "மூன்று": "3", "மூணு": "3", "நான்கு": "4", "நாலு": "4",
    "ஐந்து": "5", "அஞ்சு": "5", "ஆறு": "6", "ஏழு": "7", "எட்டு": "8", "ஒன்பது": "9",
    # Tamil (romanized)
    "poojjiyam": "0", "poojyam": "0", "suzhiyam": "0", "ondru": "1", "onnu": "1",
    "irandu": "2", "rendu": "2", "moondru": "3", "moonu": "3", "naanku": "4", "naangu": "4",
    "aindhu": "5", "ainthu": "5", "anju": "5", "ezhu": "7", "onbadhu": "9", "onbathu": "9",
    # Telugu (native)
    "సున్నా": "0", "ఒకటి": "1", "రెండు": "2", "మూడు": "3", "నాలుగు": "4",
    "ఐదు": "5", "ఆరు": "6", "ఏడు": "7", "ఎనిమిది": "8", "తొమ్మిది": "9",
    # Telugu (romanized)
    "sunna": "0", "okati": "1", "rendu": "2", "moodu": "3", "naalugu": "4", "nalugu": "4",
    "aidu": "5", "aaru": "6", "edu": "7", "enimidi": "8", "tommidi": "9",
    # Kannada (native & romanized)
    "ಸೊನ್ನೆ": "0", "ಒಂದು": "1", "ಎರಡು": "2", "ಮೂರು": "3", "ನಾಲ್ಕು": "4",
    "ಐದು": "5", "ಆರು": "6", "ಏಳು": "7", "ಎಂಟು": "8", "ಒಂಬತ್ತು": "9",
    "sonne": "0", "ondu": "1", "eradu": "2", "mooru": "3", "naalku": "4", "nalku": "4",
    "aidu": "5", "aaru": "6", "elu": "7", "entu": "8", "ombattu": "9",
}

# Number words for compound values (income / family size)
CARDINAL_WORDS: Dict[str, float] = {
    # English
    "zero": 0, "one": 1, "two": 2, "three": 3, "four": 4, "five": 5, "six": 6,
    "seven": 7, "eight": 8, "nine": 9, "ten": 10, "eleven": 11, "twelve": 12,
    "thirteen": 13, "fourteen": 14, "fifteen": 15, "sixteen": 16, "seventeen": 17,
    "eighteen": 18, "nineteen": 19, "twenty": 20, "thirty": 30, "forty": 40,
    "fifty": 50, "sixty": 60, "seventy": 70, "eighty": 80, "ninety": 90,
    "half": 0.5,
    # Hindi (native + romanized)
    "एक": 1, "दो": 2, "तीन": 3, "चार": 4, "पांच": 5, "पाँच": 5, "छह": 6, "छः": 6, "छे": 6,
    "सात": 7, "आठ": 8, "नौ": 9, "दस": 10, "ग्यारह": 11, "बारह": 12, "पंद्रह": 15, "बीस": 20,
    "पच्चीस": 25, "तीस": 30, "चालीस": 40, "पचास": 50, "साठ": 60, "सत्तर": 70, "अस्सी": 80,
    "नब्बे": 90, "डेढ़": 1.5, "डेढ़": 1.5, "ढाई": 2.5, "अढ़ाई": 2.5, "आधा": 0.5, "साढ़े": 0.5,
    "ek": 1, "do": 2, "teen": 3, "char": 4, "chaar": 4, "paanch": 5, "panch": 5,
    "chhe": 6, "che": 6, "saat": 7, "aath": 8, "nau": 9, "das": 10, "gyarah": 11,
    "barah": 12, "pandrah": 15, "bees": 20, "pachis": 25, "pachees": 25, "tees": 30,
    "chalis": 40, "pachas": 50, "pachaas": 50, "saath": 60, "sattar": 70, "assi": 80,
    "nabbe": 90, "dedh": 1.5, "dhai": 2.5, "adha": 0.5,
    # Malayalam (native + romanized)
    "ഒരു": 1, "ഒന്ന്": 1, "രണ്ട്": 2, "രണ്ടു": 2, "മൂന്ന്": 3, "മൂന്നു": 3,
    "നാല്": 4, "നാലു": 4, "അഞ്ച്": 5, "അഞ്ചു": 5, "ആറ്": 6, "ആറു": 6,
    "ഏഴ്": 7, "ഏഴു": 7, "എട്ട്": 8, "എട്ടു": 8, "ഒമ്പത്": 9, "ഒൻപത്": 9,
    "പത്ത്": 10, "പതിനഞ്ച്": 15, "ഇരുപത്": 20, "ഇരുപത്തിയഞ്ച്": 25, "മുപ്പത്": 30,
    "നാല്പത്": 40, "അമ്പത്": 50, "അമ്പതിനായിരം": 50000, "അറുപത്": 60, "എഴുപത്": 70,
    "എൺപത്": 80, "തൊണ്ണൂറ്": 90, "ഒന്നര": 1.5, "രണ്ടര": 2.5, "അര": 0.5,
    "oru": 1, "onnu": 1, "randu": 2, "moonnu": 3, "naalu": 4, "anchu": 5,
    "aaru": 6, "ezhu": 7, "ettu": 8, "ombathu": 9, "pathu": 10, "pathinanchu": 15,
    "irupathu": 20, "irupathiyanchu": 25, "muppathu": 30, "naalpathu": 40, "ambathu": 50,
    "onnara": 1.5, "randara": 2.5, "ara": 0.5,
    # Tamil (native + romanized)
    "ஒரு": 1, "ஒன்று": 1, "ஒன்னு": 1, "இரண்டு": 2, "ரெண்டு": 2, "மூன்று": 3, "மூணு": 3,
    "நான்கு": 4, "நாலு": 4, "ஐந்து": 5, "அஞ்சு": 5, "ஆறு": 6, "ஏழு": 7, "எட்டு": 8,
    "ஒன்பது": 9, "பத்து": 10, "பதினைந்து": 15, "இருபது": 20, "இருபத்தைந்து": 25,
    "முப்பது": 30, "நாற்பது": 40, "ஐம்பது": 50, "ஐம்பதாயிரம்": 50000, "அறுபது": 60,
    "எழுபது": 70, "எண்பது": 80, "தொண்ணூறு": 90, "ஒன்றரை": 1.5, "இரண்டரை": 2.5, "அரை": 0.5,
    "ondru": 1, "onnu": 1, "irandu": 2, "rendu": 2, "moondru": 3, "moonu": 3,
    "naanku": 4, "naangu": 4, "aindhu": 5, "ainthu": 5, "anju": 5, "paththu": 10,
    "irupadhu": 20, "irupathu": 20, "muppadhu": 30, "naarpadhu": 40, "aimbadhu": 50, "aimbathu": 50,
    "ondrarai": 1.5, "rendarai": 2.5, "arai": 0.5,
    # Telugu (native + romanized)
    "ఒక": 1, "ఒకటి": 1, "రెండు": 2, "మూడు": 3, "నాలుగు": 4, "ఐదు": 5, "ఆరు": 6,
    "ఏడు": 7, "ఎనిమిది": 8, "తొమ్మిది": 9, "పది": 10, "పదిహేను": 15, "ఇరవై": 20,
    "ఇరవై అయిదు": 25, "ముప్పై": 30, "నలభై": 40, "యాభై": 50, "అరవై": 60, "డెబ్బై": 70,
    "ఎనభై": 80, "తొంభై": 90, "ఒకటిన్నర": 1.5, "రెండున్నర": 2.5, "అర": 0.5,
    "oka": 1, "okati": 1, "moodu": 3, "naalugu": 4, "nalugu": 4, "aidu": 5, "edu": 7,
    "enimidi": 8, "tommidi": 9, "padi": 10, "iravai": 20, "muppai": 30, "nalabhai": 40,
    "yabhai": 50, "aravai": 60, "debbai": 70, "enabhai": 80, "tombhai": 90,
    # Kannada (native + romanized)
    "ಒಂದು": 1, "ಎರಡು": 2, "ಮೂರು": 3, "ನಾಲ್ಕು": 4, "ಐದು": 5, "ಆರು": 6, "ಏಳು": 7,
    "ಎಂಟು": 8, "ಒಂಬತ್ತು": 9, "ಹತ್ತು": 10, "ಇಪ್ಪತ್ತು": 20, "ಮೂವತ್ತು": 30, "ನಲವತ್ತು": 40, "ಐವತ್ತು": 50,
    "ondu": 1, "eradu": 2, "mooru": 3, "naalku": 4, "hattu": 10, "ippattu": 20, "aivattu": 50,
}

# Indian currency scale words -> multiplier
SCALE_WORDS: Dict[str, int] = {
    "hundred": 100, "सौ": 100, "sau": 100, "നൂറ്": 100, "നൂറു": 100, "நூறு": 100, "వంద": 100,
    "thousand": 1000, "thousands": 1000, "k": 1000,
    "हजार": 1000, "हज़ार": 1000, "hajar": 1000, "hazaar": 1000, "hazar": 1000,
    "ആയിരം": 1000, "aayiram": 1000, "ayiram": 1000,
    "ஆயிரம்": 1000, "ayiram": 1000,
    "వేలు": 1000, "వేయి": 1000, "velu": 1000, "veyi": 1000,
    "ಸಾವಿರ": 1000, "saavira": 1000,
    "lakh": 100000, "lakhs": 100000, "lac": 100000, "lacs": 100000,
    "लाख": 100000, "laakh": 100000,
    "ലക്ഷം": 100000, "laksham": 100000,
    "லட்சம்": 100000, "latcham": 100000, "laksham": 100000,
    "లక్షలు": 100000, "లక్ష": 100000, "లక్షల": 100000, "laksha": 100000, "lakshalu": 100000,
    "ಲಕ್ಷ": 100000, "laksha": 100000,
    "crore": 10000000, "crores": 10000000, "cr": 10000000,
    "करोड़": 10000000, "करोड": 10000000, "crore": 10000000, "karod": 10000000,
    "കോടി": 10000000, "kodi": 10000000,
    "கோடி": 10000000, "kodi": 10000000,
    "కోటి": 10000000, "కోట్లు": 10000000, "koti": 10000000, "kotlu": 10000000,
    "ಕೋಟಿ": 10000000,
}

# Currency / noise tokens stripped during amount parsing
CURRENCY_NOISE = {
    "rs", "rs.", "inr", "rupee", "rupees", "₹", "रुपये", "रुपए", "रुपया",
    "രൂപ", "രൂപയ്", "ரூபாய்", "ரூபாய்கள்", "రూపాయలు", "రూపాయి", "ರೂಪಾಯಿ", "ರೂಪಾಯಿಗಳು",
    "only", "per", "year", "annual", "annually", "yearly", "income", "salary", "around", "about",
}

MONTH_NAMES: Dict[str, int] = {
    # English
    "january": 1, "jan": 1, "february": 2, "feb": 2, "march": 3, "mar": 3,
    "april": 4, "apr": 4, "may": 5, "june": 6, "jun": 6, "july": 7, "jul": 7,
    "august": 8, "aug": 8, "september": 9, "sep": 9, "sept": 9,
    "october": 10, "oct": 10, "november": 11, "nov": 11, "december": 12, "dec": 12,
    # Hindi
    "जनवरी": 1, "फरवरी": 2, "फ़रवरी": 2, "मार्च": 3, "अप्रैल": 4, "मई": 5, "जून": 6,
    "जुलाई": 7, "अगस्त": 8, "सितंबर": 9, "सितम्बर": 9, "अक्टूबर": 10, "नवंबर": 11,
    "नवम्बर": 11, "दिसंबर": 12, "दिसम्बर": 12,
    # Malayalam
    "ജനുവരി": 1, "ഫെബ്രുവരി": 2, "മാർച്ച്": 3, "ഏപ്രിൽ": 4, "മെയ്": 5, "മേയ്": 5,
    "ജൂൺ": 6, "ജൂലൈ": 7, "ഓഗസ്റ്റ്": 8, "സെപ്റ്റംബർ": 9, "സെപ്റ്റംബര്": 9,
    "ഒക്ടോബർ": 10, "നവംബർ": 11, "ഡിസംബർ": 12,
    # Tamil
    "ஜனவரி": 1, "பிப்ரவரி": 2, "மார்ச்": 3, "ஏப்ரல்": 4, "மே": 5, "ஜூன்": 6,
    "ஜூலை": 7, "ஆகஸ்ட்": 8, "செப்டம்பர்": 9, "அக்டோபர்": 10, "நவம்பர்": 11, "டிசம்பர்": 12,
    # Telugu
    "జనవరి": 1, "ఫిబ్రవరి": 2, "మార్చి": 3, "ఏప్రిల్": 4, "మే": 5, "జూన్": 6,
    "జూలై": 7, "ఆగస్టు": 8, "ఆగస్ట్": 8, "సెప్టెంబర్": 9, "అక్టోబర్": 10,
    "నవంబర్": 11, "డిసెంబర్": 12,
}


def detect_script_language(text: str) -> str:
    """Best-effort script detection for Indic & Latin text."""
    for ch in text:
        code = ord(ch)
        if 0x0900 <= code <= 0x097F:
            return "hi"
        if 0x0D00 <= code <= 0x0D7F:
            return "ml"
        if 0x0B80 <= code <= 0x0BFF:
            return "ta"
        if 0x0C00 <= code <= 0x0C7F:
            return "te"
        if 0x0C80 <= code <= 0x0CFF:
            return "kn"
    return "en"


def normalize_indic_digits(text: str) -> str:
    """Convert Devanagari, Malayalam, Tamil, Telugu, and Kannada digits to ASCII."""
    return text.translate(DIGIT_TRANS_MAP)


def _clean_tokens(text: str) -> list:
    normalized = normalize_indic_digits(text.strip().lower())
    # Preserve decimal points between digits (e.g., "2.5 lakh" stays "2.5")
    normalized = re.sub(r"(?<!\d)\.(?!\d)", " ", normalized)
    normalized = re.sub(r"[,!?;:()\[\]{}\"'`]+", " ", normalized)
    return [tok for tok in normalized.split() if tok]


def parse_spoken_digits(text: str) -> Optional[str]:
    """Parse a string consisting solely of digits or spoken digit words."""
    tokens = _clean_tokens(text)
    if not tokens:
        return None
    digits = []
    for tok in tokens:
        if tok == "+91" or (len(digits) == 0 and tok == "91" and len(tokens) >= 11):
            continue
        tok_stripped = tok.replace("-", "")
        if tok_stripped.isdigit():
            digits.append(tok_stripped)
        elif tok in SINGLE_DIGIT_WORDS:
            digits.append(SINGLE_DIGIT_WORDS[tok])
        else:
            return None
    result = "".join(digits)
    return result if result else None


def parse_indian_amount(text: str) -> Optional[int]:
    """Parse a bare numeric or spoken Indian currency amount (e.g., 'दो लाख', '2.5 lakh', '2,50,000')."""
    raw = normalize_indic_digits(text.strip())
    has_currency = bool(re.search(r"₹|\brs\.?\b|\binr\b|rupees?|रुप|രൂപ|ரூபாய்|రూపాయ", raw, re.I))
    cleaned_commas = re.sub(r"(?<=\d),(?=\d)", "", raw)
    # Strip trailing currency words/symbols for numeric check
    num_only = re.sub(r"[₹,\s]|rs\.?|inr|rupees?|रुपये|रुपए|रुपया|രൂപ|ரூபாய்|రూపాయలు|రూపాయి|/-", "", cleaned_commas, flags=re.I)
    if re.fullmatch(r"\d+(\.\d{1,2})?", num_only) and (has_currency or "," in raw or re.search(r"[₹]|rs|inr", raw, re.I)):
        val = int(round(float(num_only)))
        if val > 0:
            return val

    # Spoken / mixed amount with scale words (lakh, crore, thousand, hundred)
    tokens = [t for t in _clean_tokens(cleaned_commas) if t not in CURRENCY_NOISE]
    if not tokens:
        return None

    has_scale = any(t in SCALE_WORDS for t in tokens)
    if not has_scale:
        # Handle single-word amounts like 'അമ്പതിനായിരം' (50000)
        if len(tokens) == 1 and tokens[0] in CARDINAL_WORDS and CARDINAL_WORDS[tokens[0]] >= 1000:
            return int(CARDINAL_WORDS[tokens[0]])
        return None

    total = 0.0
    current = 0.0
    matched_any = False

    for tok in tokens:
        if re.fullmatch(r"\d+(\.\d+)?", tok):
            current += float(tok)
            matched_any = True
        elif tok in CARDINAL_WORDS:
            val = CARDINAL_WORDS[tok]
            if val >= 1000:
                total += val
            else:
                current += val
            matched_any = True
        elif tok in SCALE_WORDS:
            scale = SCALE_WORDS[tok]
            if current == 0:
                current = 1.0
            total += current * scale
            current = 0.0
            matched_any = True
        elif tok in ("and", "aur", "और", "உம்", "மற்றும்", "మరియు", "ഉം"):
            continue
        else:
            return None

    total += current
    if matched_any and total >= 100:
        return int(round(total))
    return None


def parse_date(text: str) -> Optional[str]:
    """Parse a bare date in DD/MM/YYYY, YYYY-MM-DD, or DD <Month> YYYY across 5 languages."""
    raw = normalize_indic_digits(text.strip())
    # Numeric formats: DD/MM/YYYY or DD-MM-YYYY or DD.MM.YYYY
    m = re.fullmatch(r"(\d{1,2})\s*[/\-.]\s*(\d{1,2})\s*[/\-.]\s*(\d{4})", raw)
    if m:
        d, mo, y = int(m.group(1)), int(m.group(2)), int(m.group(3))
        if 1 <= d <= 31 and 1 <= mo <= 12 and 1900 <= y <= 2030:
            return f"{d:02d}/{mo:02d}/{y:04d}"

    # ISO format: YYYY-MM-DD
    m = re.fullmatch(r"(\d{4})\s*[/\-.]\s*(\d{1,2})\s*[/\-.]\s*(\d{1,2})", raw)
    if m:
        y, mo, d = int(m.group(1)), int(m.group(2)), int(m.group(3))
        if 1 <= d <= 31 and 1 <= mo <= 12 and 1900 <= y <= 2030:
            return f"{d:02d}/{mo:02d}/{y:04d}"

    # Text month format: "15 August 2002", "15 अगस्त 2002", "August 15, 2002"
    tokens = _clean_tokens(raw)
    if 2 <= len(tokens) <= 4:
        day = year = month = None
        for tok in tokens:
            if tok in MONTH_NAMES and month is None:
                month = MONTH_NAMES[tok]
            elif tok.isdigit():
                val = int(tok)
                if 1900 <= val <= 2030 and year is None:
                    year = val
                elif 1 <= val <= 31 and day is None:
                    day = val
            else:
                return None
        if day and month and year:
            return f"{day:02d}/{month:02d}/{year:04d}"
    return None


def classify_structured(text: str) -> Optional[Tuple[str, str, float]]:
    """High-precision classification for bare numbers, dates, phone numbers, PIN codes, and amounts.

    Returns (predicted_field, normalized_value, confidence) or None if the input
    should be handled by the ML classifier.
    """
    raw = text.strip()
    if not raw:
        return None

    ascii_digits_text = normalize_indic_digits(raw)

    # 1. Explicit date
    parsed_date = parse_date(raw)
    if parsed_date:
        return ("date_of_birth", parsed_date, 0.99)

    # 2. Explicit currency/comma/spoken Indian amount (e.g., "₹2,50,000", "two lakh", "दो लाख", "രണ്ട് ലക്ഷം")
    parsed_amount = parse_indian_amount(raw)
    if parsed_amount is not None:
        return ("annual_income", str(parsed_amount), 0.98)

    # 3. Bare phone / PIN / income / family count from raw or spoken digits
    compact_num = re.sub(r"[\s\-()]+", "", ascii_digits_text)
    if compact_num.startswith("+91") and len(compact_num) == 13 and compact_num[3:].isdigit():
        if compact_num[3] in "6789":
            return ("phone", compact_num[3:], 0.99)

    if re.fullmatch(r"\d+", compact_num):
        # 10-digit Indian mobile number
        if len(compact_num) == 10 and compact_num[0] in "6789":
            return ("phone", compact_num, 0.99)
        # 12-digit with 91 country code
        if len(compact_num) == 12 and compact_num.startswith("91") and compact_num[2] in "6789":
            return ("phone", compact_num[2:], 0.99)
        # 6-digit number: distinguish Indian PIN codes vs round annual incomes
        if len(compact_num) == 6:
            val = int(compact_num)
            # Round incomes like 100000, 120000, 150000, 240000, 250000, 300000, 500000
            if val >= 100000 and val % 5000 == 0:
                return ("annual_income", compact_num, 0.92)
            if compact_num[0] in "12345678":
                return ("pin_code", compact_num, 0.95)
        # 5-digit or 7-8 digit plain numbers -> annual income
        if len(compact_num) in (5, 7, 8) and int(compact_num) >= 10000:
            return ("annual_income", compact_num, 0.92)
        # Small count 1-20 -> family_members
        if 1 <= len(compact_num) <= 2 and 1 <= int(compact_num) <= 20:
            return ("family_members", compact_num, 0.96)

    # 4. Pure spoken digit sequences (e.g., "nine eight seven six five four three two one zero")
    spoken = parse_spoken_digits(raw)
    if spoken:
        if len(spoken) == 10 and spoken[0] in "6789":
            return ("phone", spoken, 0.99)
        if len(spoken) == 12 and spoken.startswith("91") and spoken[2] in "6789":
            return ("phone", spoken[2:], 0.99)
        if len(spoken) == 6 and spoken[0] in "12345678":
            return ("pin_code", spoken, 0.96)
        if 1 <= len(spoken) <= 2 and 1 <= int(spoken) <= 20:
            return ("family_members", spoken, 0.95)

    # 5. Single bare number word (1-20) -> family_members (e.g., "four", "चार", "നാല്", "நான்கு", "నాలుగు")
    tokens = _clean_tokens(raw)
    if len(tokens) == 1 and tokens[0] in CARDINAL_WORDS:
        val = CARDINAL_WORDS[tokens[0]]
        if float(val).is_integer() and 1 <= int(val) <= 20:
            return ("family_members", str(int(val)), 0.96)

    return None


def clean_name_text(text: str) -> str:
    """Clean trailing punctuation added by browser speech recognition on bare names."""
    return re.sub(r"[.!?,;:\s]+$", "", text.strip())


def enrich_prediction(text: str, ml_prediction: str, ml_confidence: Optional[float]) -> Dict[str, Any]:
    """Combine structured multilingual number/date parsing with the ML classifier."""
    lang_hint = detect_script_language(text)
    structured = classify_structured(text)

    if structured is not None:
        field, normalized, conf = structured
        return {
            "input": text,
            "predicted_field": field,
            "confidence": round(conf, 4),
            "normalized_value": normalized,
            "language_hint": lang_hint,
            "source": "rule+normalized",
        }

    normalized_value = clean_name_text(text) if ml_prediction in ("full_name", "father_name", "mother_name") else text.strip()
    return {
        "input": text,
        "predicted_field": str(ml_prediction),
        "confidence": round(float(ml_confidence), 4) if ml_confidence is not None else None,
        "normalized_value": normalized_value,
        "language_hint": lang_hint,
        "source": "ml",
    }
