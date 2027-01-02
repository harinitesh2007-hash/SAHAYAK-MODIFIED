"""Build a comprehensive multilingual bare-names and bare-numbers dataset.

Covers:
- English (en)
- Hindi (hi - Devanagari script & hi-Latn romanized)
- Malayalam (ml - Malayalam script & ml-Latn romanized)
- Tamil (ta - Tamil script & ta-Latn romanized)
- Telugu (te - Telugu script & te-Latn romanized)
- Kannada (kn-Latn preserved from existing dataset)

Prioritizes bare names and bare numbers (no carrier phrases) while retaining a
subset of original data so existing phrase/field classes stay supported.
"""

import json
import os
import random

random.seed(42)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")
ORIGINAL_PATH = os.path.join(DATA_DIR, "sahayak_voice_field_dataset_final.json")
OUTPUT_PATH = os.path.join(DATA_DIR, "sahayak_multilingual_names_numbers.json")

# ------------------------------------------------------------------
# DIGIT MAPS FOR NATIVE SCRIPTS & SPOKEN WORDS
# ------------------------------------------------------------------
NATIVE_DIGITS = {
    "en": "0123456789",
    "hi": "०१२३४५६७८९",
    "ml": "൦൧൨൩൪൫൬൭൮൯",
    "ta": "௦௧௨௩௪௫௬௭௮௯",
    "te": "౦౧౨౩౪౫౬౭౮౯",
}

SPOKEN_DIGITS = {
    "en": ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"],
    "hi": ["शून्य", "एक", "दो", "तीन", "चार", "पांच", "छह", "सात", "आठ", "नौ"],
    "hi-Latn": ["shunya", "ek", "do", "teen", "char", "paanch", "chhe", "saat", "aath", "nau"],
    "ml": ["പൂജ്യം", "ഒന്ന്", "രണ്ട്", "മൂന്ന്", "നാല്", "അഞ്ച്", "ആറ്", "ഏഴ്", "എട്ട്", "ഒമ്പത്"],
    "ml-Latn": ["poojyam", "onnu", "randu", "moonnu", "naalu", "anchu", "aaru", "ezhu", "ettu", "ombathu"],
    "ta": ["பூஜ்ஜியம்", "ஒன்று", "இரண்டு", "மூன்று", "நான்கு", "ஐந்து", "ஆறு", "ஏழு", "எட்டு", "ஒன்பது"],
    "ta-Latn": ["poojjiyam", "ondru", "irandu", "moondru", "naanku", "aindhu", "aaru", "ezhu", "ettu", "onbadhu"],
    "te": ["సున్నా", "ఒకటి", "రెండు", "మూడు", "నాలుగు", "ఐదు", "ఆరు", "ఏడు", "ఎనిమిది", "తొమ్మిది"],
    "te-Latn": ["sunna", "okati", "rendu", "moodu", "naalugu", "aidu", "aaru", "edu", "enimidi", "tommidi"],
}

# ------------------------------------------------------------------
# NAMES ACROSS ENGLISH, HINDI, MALAYALAM, TAMIL, TELUGU
# ------------------------------------------------------------------
EN_FIRST = [
    "Rahul", "Rohan", "Priya", "Arjun", "Ananya", "Kiran", "Suresh", "Meena", "Vijay", "Sneha",
    "Amit", "Kavya", "Manoj", "Deepa", "Abhishek", "Mohammed", "Pooja", "Naveen", "Akash", "Lakshmi",
    "Karthik", "Divya", "Srinivas", "Anjali", "Nikhil", "Swathi", "Ramesh", "Mahesh", "Rajesh", "Sunita",
    "Geetha", "Savitha", "Radha", "Vikram", "Asha", "Prakash", "Sanjay", "Rekha", "Deepak", "Neha",
    "Gautam", "Varun", "Siddharth", "Aditi", "Meera", "Harish", "Ganesh", "Shruti", "Ishaan", "Aarav",
    "Vihaan", "Vivaan", "Aditya", "Reyansh", "Sai", "Atharv", "Krishna", "Dhruv", "Kabir", "Riya",
    "Saanvi", "Diya", "Aadhya", "Pari", "Anvi", "Prisha", "Shreya", "Tanvi", "Aishwarya", "Keerthi",
    "Akhil", "Ashwin", "Bharath", "Chaitanya", "Dinesh", "Faisal", "Gopal", "Hemant", "Imran", "Jatin",
    "Kailash", "Lokesh", "Madhav", "Nitin", "Omkar", "Pavan", "Qasim", "Raghav", "Sachin", "Tarun",
    "Uday", "Venkat", "Yash", "Zoya", "Farah", "Salman", "Amina", "Ayesha", "Joseph", "Mary",
    "Thomas", "George", "David", "Daniel", "Samuel", "Peter", "Paul", "John", "Jon", "Harry",
    "Hairy", "Sarah", "Sara", "Sean", "Shawn", "Steven", "Stephen", "Aaron", "Aron", "Ashley",
    "Ashlee", "Katherine", "Catherine", "Michael", "Robert", "James", "Emma", "Olivia", "Sophia", "Grace",
    "Harpreet", "Gurpreet", "Manpreet", "Simran", "Jaspreet", "Sukhdev", "Balwinder", "Amrit", "Tejas", "Nandini",
    "Bhavna", "Chandni", "Devika", "Esha", "Gauri", "Hema", "Indira", "Jyoti", "Komal", "Leela",
    "Mala", "Nisha", "Padma", "Rachna", "Shobha", "Tara", "Uma", "Vandana", "Yamini", "Zarina",
]

EN_LAST = [
    "Sharma", "Verma", "Kumar", "Kumari", "Reddy", "Rao", "Nair", "Menon", "Pillai", "Kurup",
    "Iyer", "Iyengar", "Shetty", "Gowda", "Hegde", "Patel", "Shah", "Desai", "Mehta", "Joshi",
    "Kulkarni", "Deshmukh", "Patil", "Singh", "Kaur", "Gill", "Bhat", "Bhatt", "Gupta", "Agarwal",
    "Bansal", "Chopra", "Kapoor", "Malhotra", "Khanna", "Mishra", "Pandey", "Tiwari", "Dubey", "Yadav",
    "Chauhan", "Thakur", "Rajput", "Sinha", "Das", "Bose", "Sen", "Ghosh", "Banerjee", "Chatterjee",
    "Mukherjee", "Dutta", "Roy", "Sarkar", "Subramanian", "Krishnan", "Venkatesh", "Murugan", "Selvam", "Natarajan",
    "Rajan", "Sundaram", "Prasad", "Naidu", "Chowdhury", "Choudhary", "Raju", "Sastry", "Murthy", "Varma",
    "Khan", "Ahmed", "Ali", "Hussain", "Shaikh", "Siddiqui", "Ansari", "Qureshi", "Mirza", "Begum",
    "Fernandes", "Dsouza", "Pinto", "Lobo", "Mathew", "Varghese", "Cherian", "Kurian", "Oommen", "Smith",
    "Brown", "Wilson", "Miller", "Taylor", "Anderson", "Jackson", "White", "Harris", "Martin", "Clark",
]

HI_FIRST = [
    "राहुल", "रोहन", "प्रिया", "अर्जुन", "अनन्या", "किरण", "सुरेश", "मीना", "विजय", "स्नेहा",
    "अमित", "काव्या", "मनोज", "दीपा", "अभिषेक", "मोहम्मद", "पूजा", "नवीन", "आकाश", "लक्ष्मी",
    "अंजलि", "निखिल", "रमेश", "महेश", "राजेश", "सुनीता", "गीता", "राधा", "विक्रम", "आशा",
    "प्रकाश", "संजय", "रेखा", "दीपक", "नेहा", "वरुण", "सिद्धार्थ", "अदिति", "मीरा", "हरीश",
    "गणेश", "श्रुति", "ईशान", "आरव", "विहान", "आदित्य", "कृष्ण", "ध्रुव", "कबीर", "रिया",
    "दिया", "श्रेया", "तन्वी", "ऐश्वर्या", "दिनेश", "गोपाल", "हेमंत", "इमरान", "जतिन", "लोकेश",
    "माधव", "नितिन", "ओमकार", "पवन", "राघव", "सचिन", "तरुण", "उदय", "यश", "ज़ोया",
    "सलमान", "आयशा", "अमीना", "कमल", "नंदिनी", "भावना", "देविका", "गौरी", "हेमा", "इंदिरा",
    "ज्योति", "कोमल", "लीला", "निशा", "पद्मा", "रचना", "शोभा", "तारा", "उमा", "वंदना",
    "हरप्रीत", "गुरप्रीत", "सिमरन", "बलविंदर", "अमृत", "संतोष", "अशोक", "विनोद", "पंकज", "राजीव",
]

HI_LAST = [
    "शर्मा", "वर्मा", "कुमार", "कुमारी", "सिंह", "कौर", "पटेल", "शाह", "मेहता", "जोशी",
    "गुप्ता", "अग्रवाल", "बंसल", "चोपड़ा", "कपूर", "मल्होत्रा", "खन्ना", "मिश्रा", "पांडे", "तिवारी",
    "दुबे", "यादव", "चौहान", "ठाकुर", "राजपूत", "सिन्हा", "दास", "बोस", "सेन", "घोष",
    "रॉय", "खान", "अहमद", "अली", "हुसैन", "शेख", "अंसारी", "बेगम", "राव", "रेड्डी",
    "नायर", "अय्यर", "देसाई", "कुलकर्णी", "पाटिल", "देशमुख", "त्रिपाठी", "शुक्ला", "सक्सेना", "जैन",
]

ML_FIRST = [
    "രാഹുൽ", "രോഹൻ", "പ്രിയ", "അർജുൻ", "അനന്യ", "കിരൺ", "സുരേഷ്", "മീന", "വിജയ്", "സ്നേഹ",
    "അമിത്", "കാവ്യ", "മനോജ്", "ദീപ", "അഭിഷേക്", "മുഹമ്മദ്", "പൂജ", "നവീൻ", "ആകാശ്", "ലക്ഷ്മി",
    "കാർത്തിക്", "ദിവ്യ", "അഞ്ജലി", "നിഖിൽ", "സ്വാതി", "രമേഷ്", "മഹേഷ്", "രാജേഷ്", "സുനിത", "ഗീത",
    "അനിൽ", "ബിജു", "വിനോദ്", "സന്തോഷ്", "ജോൺ", "ജോസഫ്", "തോമസ്", "മേരി", "അരുൺ", "അഖിൽ",
    "ആതിര", "ഐശ്വര്യ", "അപർണ്ണ", "ബാലു", "ചിത്ര", "ദേവിക", "ഫാത്തിമ", "ഗൗതം", "ഹരി", "ഇന്ദു",
    "ജയൻ", "കൃഷ്ണ", "മാധവ്", "നിത്യ", "രേഖ", "രേവതി", "സജി", "ശരത്", "ശ്രീജ", "സുധ",
    "അഷ്റഫ്", "റഫീഖ്", "ഷമീർ", "നിസാർ", "ആയിഷ", "സഫിയ", "സുലൈമാൻ", "മാർട്ടിൻ", "ജോർജ്", "ഡേവിഡ്",
]

ML_LAST = [
    "നായർ", "മേനോൻ", "പിള്ള", "കുറുപ്പ്", "പണിക്കർ", "വാര്യർ", "നമ്പൂതിരി", "ശർമ്മ", "കുമാർ", "രാജൻ",
    "കൃഷ്ണൻ", "ജോസഫ്", "തോമസ്", "മാത്യു", "വർഗീസ്", "ചെറിയാൻ", "കുര്യൻ", "ഉമ്മൻ", "അഹമ്മദ്", "ഖാൻ",
    "അലി", "ഹുസൈൻ", "ഷെട്ടി", "റാവു", "അയ്യർ", "മോഹൻ", "ദാസ്", "വർമ്മ", "നാഥ്", "ബാബു",
]

TA_FIRST = [
    "ராகுல்", "ரோஹன்", "பிரியா", "அர்ஜுன்", "அனன்யா", "கிரண்", "சுரேஷ்", "மீனா", "விஜய்", "ஸ்நேகா",
    "அமித்", "காவ்யா", "மனோஜ்", "தீபா", "அபிஷேக்", "முகமது", "பூஜா", "நவீன்", "ஆகாஷ்", "லட்சுமி",
    "கார்த்திக்", "திவ்யா", "அஞ்சலி", "நிகில்", "சுவாதி", "ரமேஷ்", "மகேஷ்", "ராஜேஷ்", "சுனிதா", "கீதா",
    "அருண்", "பாலா", "செல்வம்", "முருகன்", "செந்தில்", "பிரபு", "சக்தி", "சுந்தர்", "கவிதா", "மாலா",
    "நந்தினி", "பவித்ரா", "கணேஷ்", "சரவணன்", "விக்ரம்", "மணி", "தங்கம்", "ராணி", "செல்வி", "ஜெயா",
    "ரேவதி", "உமா", "வினோத்", "தீபக்", "அகிலா", "பாரதி", "இளையராஜா", "கலை", "மதி", "தமிழ்",
    "அப்துல்", "இஸ்மாயில்", "பாத்திமா", "ஆயிஷா", "ஜோசப்", "மேரி", "தாமஸ்", "ஜான்", "பீட்டர்", "ரவி",
]

TA_LAST = [
    "குமார்", "சர்மா", "வர்மா", "ஐயர்", "ஐயங்கார்", "சுப்பிரமணியன்", "கிருஷ்ணன்", "நடராஜன்", "முருகன்", "செல்வம்",
    "ராஜன்", "சுந்தரம்", "வேங்கடேஷ்", "ராமன்", "நாதன்", "பாபு", "ராவ்", "ரெட்டி", "நாயர்", "பிள்ளை",
    "கான்", "அகமது", "அலி", "முகமது", "சேக்", "ஜோசப்", "தாமஸ்", "பால்", "தாஸ்", "தேவி",
]

TE_FIRST = [
    "రాహుల్", "రోహన్", "ప్రియ", "అర్జున్", "అనన్య", "కిరణ్", "సురేష్", "మీనా", "విజయ్", "స్నేహ",
    "అమిత్", "కావ్య", "మనోజ్", "దీప", "అభిషేక్", "మహమ్మద్", "పూజ", "నవీన్", "ఆకాష్", "లక్ష్మి",
    "కార్తీక్", "దివ్య", "శ్రీనివాస్", "అంజలి", "నిఖిల్", "స్వాతి", "రమేష్", "మహేష్", "రాజేష్", "సునీత",
    "గీత", "రాధ", "విక్రమ్", "ప్రకాష్", "సంజయ్", "రేఖ", "దీపక్", "సాయి", "కృష్ణ", "వెంకట్",
    "పవన్", "తేజ", "అఖిల్", "అరవింద్", "భరత్", "చైతన్య", "దినేష్", "గోపాల్", "హరీష్", "కళ్యాణ్",
    "మధు", "నరేష్", "ప్రసాద్", "రఘు", "శంకర్", "ఉదయ్", "భవాని", "చంద్ర", "దుర్గ", "గాయత్రి",
    "హరిత", "ఇందిర", "జ్యోతి", "కవిత", "మాధవి", "నందిని", "పద్మ", "రాణి", "శ్రావణి", "యామిని",
]

TE_LAST = [
    "రెడ్డి", "రావు", "శర్మ", "వర్మ", "కుమార్", "కుమారి", "నాయుడు", "చౌదరి", "రాజు", "శాస్త్రి",
    "మూర్తి", "ప్రసాద్", "నాయర్", "అయ్యర్", "గుప్తా", "పటేల్", "సింగ్", "ఖాన్", "అహ్మద్", "అలీ",
    "హుస్సేన్", "షేక్", "బేగం", "దేవి", "కృష్ణ", "మోహన్", "బాబు", "దాస్", "జోసెఫ్", "థామస్",
]

# ------------------------------------------------------------------
# INCOME SPOKEN PHRASES (BARE AMOUNTS — NO CARRIER PHRASES)
# ------------------------------------------------------------------
INCOME_VALUES = [
    25000, 36000, 48000, 50000, 60000, 72000, 75000, 80000, 90000,
    100000, 120000, 150000, 180000, 200000, 240000, 250000, 300000, 350000,
    360000, 400000, 420000, 450000, 480000, 500000, 550000, 600000, 650000,
    700000, 720000, 750000, 800000, 900000, 950000, 1000000, 1200000, 1500000,
    1800000, 2000000, 2500000, 3000000, 5000000, 10000000,
]

SPOKEN_INCOMES = [
    # English
    ("en", "twenty five thousand", 25000), ("en", "fifty thousand", 50000), ("en", "seventy five thousand", 75000),
    ("en", "one lakh", 100000), ("en", "one lakh twenty thousand", 120000), ("en", "one lakh fifty thousand", 150000),
    ("en", "one point five lakh", 150000), ("en", "two lakh", 200000), ("en", "two lakh fifty thousand", 250000),
    ("en", "two point five lakh", 250000), ("en", "three lakh", 300000), ("en", "four lakh", 400000),
    ("en", "five lakh", 500000), ("en", "six lakh", 600000), ("en", "seven lakh", 700000), ("en", "eight lakh", 800000),
    ("en", "nine lakh", 900000), ("en", "ten lakh", 1000000), ("en", "twelve lakh", 1200000), ("en", "fifteen lakh", 1500000),
    ("en", "twenty lakh", 2000000), ("en", "twenty five lakh", 2500000), ("en", "one crore", 10000000),
    # Hindi (native + romanized)
    ("hi", "पच्चीस हजार", 25000), ("hi", "पचास हजार", 50000), ("hi", "पचहत्तर हजार", 75000),
    ("hi", "एक लाख", 100000), ("hi", "डेढ़ लाख", 150000), ("hi", "दो लाख", 200000), ("hi", "ढाई लाख", 250000),
    ("hi", "तीन लाख", 300000), ("hi", "चार लाख", 400000), ("hi", "पांच लाख", 500000), ("hi", "पाँच लाख", 500000),
    ("hi", "छह लाख", 600000), ("hi", "सात लाख", 700000), ("hi", "आठ लाख", 800000), ("hi", "दस लाख", 1000000),
    ("hi", "बारह लाख", 1200000), ("hi", "पंद्रह लाख", 1500000), ("hi", "बीस लाख", 2000000), ("hi", "एक करोड़", 10000000),
    ("hi-Latn", "pachaas hazaar", 50000), ("hi-Latn", "ek lakh", 100000), ("hi-Latn", "dedh lakh", 150000),
    ("hi-Latn", "do lakh", 200000), ("hi-Latn", "dhai lakh", 250000), ("hi-Latn", "teen lakh", 300000),
    ("hi-Latn", "char lakh", 400000), ("hi-Latn", "paanch lakh", 500000), ("hi-Latn", "das lakh", 1000000),
    # Malayalam (native + romanized)
    ("ml", "അമ്പതിനായിരം", 50000), ("ml", "ഒരു ലക്ഷം", 100000), ("ml", "ഒന്നര ലക്ഷം", 150000),
    ("ml", "രണ്ട് ലക്ഷം", 200000), ("ml", "രണ്ടര ലക്ഷം", 250000), ("ml", "മൂന്ന് ലക്ഷം", 300000),
    ("ml", "നാല് ലക്ഷം", 400000), ("ml", "അഞ്ച് ലക്ഷം", 500000), ("ml", "ആറ് ലക്ഷം", 600000),
    ("ml", "ഏഴ് ലക്ഷം", 700000), ("ml", "എട്ട് ലക്ഷം", 800000), ("ml", "പത്ത് ലക്ഷം", 1000000),
    ("ml", "പതിനഞ്ച് ലക്ഷം", 1500000), ("ml", "ഇരുപത് ലക്ഷം", 2000000), ("ml", "ഒരു കോടി", 10000000),
    ("ml-Latn", "oru laksham", 100000), ("ml-Latn", "randu laksham", 200000), ("ml-Latn", "moonnu laksham", 300000),
    ("ml-Latn", "naalu laksham", 400000), ("ml-Latn", "anchu laksham", 500000), ("ml-Latn", "pathu laksham", 1000000),
    # Tamil (native + romanized)
    ("ta", "ஐம்பதாயிரம்", 50000), ("ta", "ஒரு லட்சம்", 100000), ("ta", "ஒன்றரை லட்சம்", 150000),
    ("ta", "இரண்டு லட்சம்", 200000), ("ta", "ரெண்டு லட்சம்", 200000), ("ta", "மூன்று லட்சம்", 300000),
    ("ta", "நான்கு லட்சம்", 400000), ("ta", "ஐந்து லட்சம்", 500000), ("ta", "ஆறு லட்சம்", 600000),
    ("ta", "ஏழு லட்சம்", 700000), ("ta", "எட்டு லட்சம்", 800000), ("ta", "பத்து லட்சம்", 1000000),
    ("ta", "பதினைந்து லட்சம்", 1500000), ("ta", "இருபது லட்சம்", 2000000), ("ta", "ஒரு கோடி", 10000000),
    ("ta-Latn", "oru latcham", 100000), ("ta-Latn", "irandu latcham", 200000), ("ta-Latn", "rendu laksham", 200000),
    ("ta-Latn", "moondru latcham", 300000), ("ta-Latn", "aindhu latcham", 500000), ("ta-Latn", "paththu latcham", 1000000),
    # Telugu (native + romanized)
    ("te", "యాభై వేలు", 50000), ("te", "ఒక లక్ష", 100000), ("te", "రెండు లక్షలు", 200000),
    ("te", "మూడు లక్షలు", 300000), ("te", "నాలుగు లక్షలు", 400000), ("te", "ఐదు లక్షలు", 500000),
    ("te", "ఆరు లక్షలు", 600000), ("te", "ఏడు లక్షలు", 700000), ("te", "ఎనిమిది లక్షలు", 800000),
    ("te", "పది లక్షలు", 1000000), ("te", "పదిహేను లక్షలు", 1500000), ("te", "ఇరవై లక్షలు", 2000000),
    ("te", "ఒక కోటి", 10000000),
    ("te-Latn", "oka laksha", 100000), ("te-Latn", "rendu lakshalu", 200000), ("te-Latn", "moodu lakshalu", 300000),
    ("te-Latn", "naalugu lakshalu", 400000), ("te-Latn", "aidu lakshalu", 500000), ("te-Latn", "padi lakshalu", 1000000),
]

MONTHS_BY_LANG = {
    "en": ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    "hi": ["जनवरी", "फरवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"],
    "ml": ["ജനുവരി", "ഫെബ്രുവരി", "മാർച്ച്", "ഏപ്രിൽ", "മെയ്", "ജൂൺ", "ജൂലൈ", "ഓഗസ്റ്റ്", "സെപ്റ്റംബർ", "ഒക്ടോബർ", "നവംബർ", "ഡിസംബർ"],
    "ta": ["ஜனவரி", "பிப்ரவரி", "மார்ச்", "ஏப்ரல்", "மே", "ஜூன்", "ஜூலை", "ஆகஸ்ட்", "செப்டம்பர்", "அக்டோபர்", "நவம்பர்", "டிசம்பர்"],
    "te": ["జనవరి", "ఫిబ్రవరి", "మార్చి", "ఏప్రిల్", "మే", "జూన్", "జూలై", "ఆగస్టు", "సెప్టెంబర్", "అక్టోబర్", "నవంబర్", "డిసెంబర్"],
}

FAMILY_WORDS = [
    ("en", ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"]),
    ("hi", ["एक", "दो", "तीन", "चार", "पांच", "छह", "सात", "आठ", "नौ", "दस", "ग्यारह", "बारह"]),
    ("hi-Latn", ["ek", "do", "teen", "char", "paanch", "chhe", "saat", "aath", "nau", "das"]),
    ("ml", ["ഒന്ന്", "രണ്ട്", "മൂന്ന്", "നാല്", "അഞ്ച്", "ആറ്", "ഏഴ്", "എട്ട്", "ഒമ്പത്", "പത്ത്"]),
    ("ml-Latn", ["onnu", "randu", "moonnu", "naalu", "anchu", "aaru", "ezhu", "ettu", "ombathu", "pathu"]),
    ("ta", ["ஒன்று", "இரண்டு", "மூன்று", "நான்கு", "ஐந்து", "ஆறு", "ஏழு", "எட்டு", "ஒன்பது", "பத்து"]),
    ("ta-Latn", ["ondru", "irandu", "moondru", "naanku", "aindhu", "aaru", "ezhu", "ettu", "onbadhu", "paththu"]),
    ("te", ["ఒకటి", "రెండు", "మూడు", "నాలుగు", "ఐదు", "ఆరు", "ఏడు", "ఎనిమిది", "తొమ్మిది", "పది"]),
    ("te-Latn", ["okati", "rendu", "moodu", "naalugu", "aidu", "aaru", "edu", "enimidi", "tommidi", "padi"]),
]

PIN_PREFIXES = [
    "110", "122", "141", "160", "201", "226", "302", "380", "400", "411",
    "500", "520", "530", "560", "570", "575", "580", "600", "625", "641",
    "673", "682", "695", "700", "751", "781", "800", "834",
]


def to_native_digits(ascii_num: str, lang: str) -> str:
    table = str.maketrans("0123456789", NATIVE_DIGITS[lang])
    return ascii_num.translate(table)


def format_indian_comma(num: int) -> str:
    s = str(num)
    if len(s) <= 3:
        return s
    last3 = s[-3:]
    rest = s[:-3]
    groups = []
    while len(rest) > 2:
        groups.append(rest[-2:])
        rest = rest[:-2]
    if rest:
        groups.append(rest)
    groups.reverse()
    return ",".join(groups) + "," + last3


def add(samples: list, seen: set, text: str, field: str, value: str, lang: str, kind: str = "text", source: str = "bare_multilingual"):
    cleaned = " ".join(str(text).strip().split())
    if not cleaned:
        return
    key = (cleaned.lower(), field)
    if key in seen:
        return
    seen.add(key)
    samples.append({
        "text": cleaned,
        "field": field,
        "value": str(value),
        "language": lang,
        "type": kind,
        "source": source,
    })


def generate_name_samples(samples, seen):
    lang_pools = [
        ("en", EN_FIRST, EN_LAST, 4200),
        ("hi", HI_FIRST, HI_LAST, 2200),
        ("ml", ML_FIRST, ML_LAST, 1600),
        ("ta", TA_FIRST, TA_LAST, 1600),
        ("te", TE_FIRST, TE_LAST, 1600),
    ]
    initials = list("ABCKMNPRSTV")
    for lang, firsts, lasts, target in lang_pools:
        # Single bare first names
        for fn in firsts:
            add(samples, seen, fn, "full_name", fn, lang)
        # Bare full names (First Last)
        combos = [(f, l) for f in firsts for l in lasts]
        random.shuffle(combos)
        count = 0
        for f, l in combos:
            if count >= target:
                break
            full = f"{f} {l}"
            add(samples, seen, full, "full_name", full, lang)
            count += 1
        # Initial + Name for English
        if lang == "en":
            for _ in range(300):
                init = random.choice(initials)
                f = random.choice(firsts)
                l = random.choice(lasts)
                if random.random() < 0.5:
                    txt = f"{init}. {f}"
                else:
                    txt = f"{f} {init}. {l}"
                add(samples, seen, txt, "full_name", txt, lang)


def generate_phone_samples(samples, seen):
    for _ in range(3000):
        digits = random.choice("6789") + "".join(random.choices("0123456789", k=9))
        fmt = random.random()
        if fmt < 0.35:
            add(samples, seen, digits, "phone", digits, "en", "number")
        elif fmt < 0.55:
            add(samples, seen, f"{digits[:5]} {digits[5:]}", "phone", digits, "en", "number")
        elif fmt < 0.70:
            add(samples, seen, f"{digits[:3]} {digits[3:6]} {digits[6:]}", "phone", digits, "en", "number")
        elif fmt < 0.85:
            add(samples, seen, f"{digits[:5]}-{digits[5:]}", "phone", digits, "en", "number")
        else:
            add(samples, seen, f"+91 {digits}", "phone", digits, "en", "number")

    # Native Indic script digits
    for lang in ("hi", "ml", "ta", "te"):
        for _ in range(400):
            digits = random.choice("6789") + "".join(random.choices("0123456789", k=9))
            native = to_native_digits(digits, lang)
            text = native if random.random() < 0.6 else f"{native[:5]} {native[5:]}"
            add(samples, seen, text, "phone", digits, lang, "number")

    # Spoken digit sequences in all 5 languages (native + romanized)
    for lang, words in SPOKEN_DIGITS.items():
        per_lang = 600 if lang == "en" else 400
        for _ in range(per_lang):
            digits = random.choice("6789") + "".join(random.choices("0123456789", k=9))
            spoken = " ".join(words[int(d)] for d in digits)
            add(samples, seen, spoken, "phone", digits, lang, "number")


def generate_pin_samples(samples, seen):
    for _ in range(2500):
        pin = random.choice(PIN_PREFIXES) + f"{random.randint(1, 999):03d}"
        if random.random() < 0.65:
            add(samples, seen, pin, "pin_code", pin, "en", "number")
        else:
            add(samples, seen, f"{pin[:3]} {pin[3:]}", "pin_code", pin, "en", "number")

    for lang in ("hi", "ml", "ta", "te"):
        for _ in range(300):
            pin = random.choice(PIN_PREFIXES) + f"{random.randint(1, 999):03d}"
            native = to_native_digits(pin, lang)
            add(samples, seen, native, "pin_code", pin, lang, "number")

    for lang, words in SPOKEN_DIGITS.items():
        for _ in range(250):
            pin = random.choice(PIN_PREFIXES) + f"{random.randint(1, 999):03d}"
            spoken = " ".join(words[int(d)] for d in pin)
            add(samples, seen, spoken, "pin_code", pin, lang, "number")


def generate_income_samples(samples, seen):
    # Spoken bare incomes across all 5 languages (native + romanized)
    currency_suffix = {
        "en": ["", " rupees", " rs", " inr"],
        "hi": ["", " रुपये", " रुपए"],
        "hi-Latn": ["", " rupees", " rupaye"],
        "ml": ["", " രൂപ"],
        "ml-Latn": ["", " rupees", " roopa"],
        "ta": ["", " ரூபாய்"],
        "ta-Latn": ["", " rupees", " roobai"],
        "te": ["", " రూపాయలు"],
        "te-Latn": ["", " rupees", " roopayalu"],
    }
    for lang, phrase, val in SPOKEN_INCOMES:
        for suf in currency_suffix.get(lang, [""]):
            add(samples, seen, f"{phrase}{suf}", "annual_income", str(val), lang, "number")

    # Numeric bare incomes (formatted, ₹-prefixed, plain round amounts, native Indic digits)
    for val in INCOME_VALUES:
        comma = format_indian_comma(val)
        add(samples, seen, str(val), "annual_income", str(val), "en", "number")
        add(samples, seen, comma, "annual_income", str(val), "en", "number")
        add(samples, seen, f"₹{val}", "annual_income", str(val), "en", "number")
        add(samples, seen, f"₹{comma}", "annual_income", str(val), "en", "number")
        add(samples, seen, f"Rs {comma}", "annual_income", str(val), "en", "number")
        add(samples, seen, f"Rs. {val}", "annual_income", str(val), "en", "number")
        add(samples, seen, f"{val} rupees", "annual_income", str(val), "en", "number")
        for lang in ("hi", "ml", "ta", "te"):
            native = to_native_digits(str(val), lang)
            add(samples, seen, native, "annual_income", str(val), lang, "number")
            add(samples, seen, f"₹{native}", "annual_income", str(val), lang, "number")

    # Extra decimal lakh / k variations
    for i in range(1, 50):
        val = i * 50000
        lakh = val / 100000
        lakh_str = f"{int(lakh)}" if lakh.is_integer() else f"{lakh:g}"
        add(samples, seen, f"{lakh_str} lakh", "annual_income", str(val), "en", "number")
        add(samples, seen, f"{lakh_str} lakhs", "annual_income", str(val), "en", "number")
        add(samples, seen, f"{lakh_str} लाख", "annual_income", str(val), "hi", "number")
        add(samples, seen, f"{lakh_str} ലക്ഷം", "annual_income", str(val), "ml", "number")
        add(samples, seen, f"{lakh_str} லட்சம்", "annual_income", str(val), "ta", "number")
        add(samples, seen, f"{lakh_str} లక్షలు", "annual_income", str(val), "te", "number")
        add(samples, seen, str(val), "annual_income", str(val), "en", "number")
        add(samples, seen, format_indian_comma(val), "annual_income", str(val), "en", "number")


def generate_dob_samples(samples, seen):
    for _ in range(1800):
        d = random.randint(1, 28)
        m = random.randint(1, 12)
        y = random.randint(1945, 2024)
        canonical = f"{d:02d}/{m:02d}/{y:04d}"
        sep = random.choice(["/", "-", "."])
        txt = f"{d:02d}{sep}{m:02d}{sep}{y:04d}" if random.random() < 0.75 else f"{y:04d}-{m:02d}-{d:02d}"
        add(samples, seen, txt, "date_of_birth", canonical, "en", "date")

    for lang, months in MONTHS_BY_LANG.items():
        per_lang = 500 if lang == "en" else 350
        for _ in range(per_lang):
            d = random.randint(1, 28)
            m = random.randint(1, 12)
            y = random.randint(1945, 2024)
            canonical = f"{d:02d}/{m:02d}/{y:04d}"
            month_name = months[m - 1]
            if lang == "en" and random.random() < 0.3:
                txt = f"{month_name} {d}, {y}"
            else:
                txt = f"{d} {month_name} {y}"
            add(samples, seen, txt, "date_of_birth", canonical, lang, "date")


def generate_family_samples(samples, seen):
    for n in range(1, 21):
        add(samples, seen, str(n), "family_members", str(n), "en", "number")
        for lang in ("hi", "ml", "ta", "te"):
            add(samples, seen, to_native_digits(str(n), lang), "family_members", str(n), lang, "number")

    for lang, words in FAMILY_WORDS:
        for idx, word in enumerate(words, start=1):
            add(samples, seen, word, "family_members", str(idx), lang, "number")


def merge_original_subset(samples, seen):
    if not os.path.exists(ORIGINAL_PATH):
        return
    with open(ORIGINAL_PATH, "r", encoding="utf-8") as f:
        original = json.load(f)

    # Keep balanced subset of phrase/context classes (especially address, occupation, father_name, mother_name)
    # while skipping the broken 0000... synthetic phones/PINs from the old dataset.
    limits = {
        "address": 800,
        "occupation": 800,
        "father_name": 600,
        "mother_name": 600,
        "full_name": 400,
        "annual_income": 300,
        "date_of_birth": 300,
        "family_members": 300,
    }
    counts = {k: 0 for k in limits}
    random.shuffle(original)
    for item in original:
        field = item.get("field", "")
        if field not in limits or counts[field] >= limits[field]:
            continue
        add(
            samples,
            seen,
            item.get("text", ""),
            field,
            item.get("value", ""),
            item.get("language", "en"),
            item.get("type", "text"),
            source="original_subset",
        )
        counts[field] += 1


def main():
    samples = []
    seen = set()

    generate_name_samples(samples, seen)
    generate_phone_samples(samples, seen)
    generate_pin_samples(samples, seen)
    generate_income_samples(samples, seen)
    generate_dob_samples(samples, seen)
    generate_family_samples(samples, seen)
    merge_original_subset(samples, seen)

    random.shuffle(samples)

    os.makedirs(DATA_DIR, exist_ok=True)
    with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
        json.dump(samples, f, ensure_ascii=False, indent=1)

    from collections import Counter
    by_field = Counter(s["field"] for s in samples)
    by_lang = Counter(s["language"] for s in samples)
    by_src = Counter(s["source"] for s in samples)

    print("=" * 60)
    print("SAHAYAK MULTILINGUAL NAMES & NUMBERS DATASET BUILT")
    print("=" * 60)
    print(f"Total unique samples: {len(samples)}")
    print("\nBy field:")
    for k, v in sorted(by_field.items()):
        print(f"  {k:18} {v}")
    print("\nBy language:")
    for k, v in sorted(by_lang.items()):
        print(f"  {k:18} {v}")
    print("\nBy source:")
    for k, v in sorted(by_src.items()):
        print(f"  {k:18} {v}")
    print(f"\nSaved to: {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
