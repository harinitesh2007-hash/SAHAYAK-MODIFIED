import json, os
from collections import Counter

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, 'data')
SOURCE_PATH = os.path.join(DATA_DIR, 'training_data_v3.json')
OUTPUT_PATH = os.path.join(DATA_DIR, 'training_data_v2_merged.json')

# Curated additions: distinct real-world phrasing, not mechanically generated prefix/suffix combinations.
EXTRA = {
'greeting': [
'hello sahayak','hey sahayak','hi there','hello ji','namaste','namaskara','good morning','good afternoon','good evening','hey bro','hi anna','hello, are you there','anyone there','can we talk','ನಮಸ್ಕಾರ','ನಮಸ್ಕಾರ ಸಹಾಯಕ','ಹಾಯ್','ನೀವು ಇದ್ದೀರಾ','namaskara anna','namaskara, help maadi','नमस्ते','नमस्कार सहायक','हाय','आप हो क्या','வணக்கம்','வணக்கம் உதவியாளர்','హలో','నమస్కారం','ഹലോ','നമസ്കാരം'
],
'introduce': [
'who are you','what is sahayak','tell me about yourself','what can i call you','what do you do','are you a chatbot','are you an ai assistant','what is your purpose','who made you','what services do you handle','ನೀನು ಯಾರು','ನಿಮ್ಮ ಬಗ್ಗೆ ಹೇಳಿ','ನೀವು ಏನು ಮಾಡುತ್ತೀರಿ','sahayak andre enu','आप कौन हो','अपने बारे में बताओ','तुम क्या करते हो','சஹாயக் என்றால் என்ன','நீங்கள் யார்','మీరు ఎవరు','మీ గురించి చెప్పండి','നിങ്ങൾ ആരാണ്','നിങ്ങളെക്കുറിച്ച് പറയൂ'
],
'help': [
'help me please','i need some assistance','guide me through the process','i am confused what to do','can you guide me','please explain how to use this','i dont know where to start','need help with government services','can you assist me with an application','what should i do next','help maadi','nanage help beku','ನನಗೆ ಸಹಾಯ ಬೇಕು','application madoke help maadi','मुझे मदद चाहिए','मेरी सहायता करो','मुझे समझ नहीं आ रहा क्या करना है','எனக்கு உதவி வேண்டும்','எப்படி செய்வது என்று சொல்லுங்கள்','నాకు సహాయం కావాలి','എനിക്ക് സഹായം വേണം'
],
'thanks': [
' thank you','thanks a lot','thank you so much','that helped','great, thanks','appreciate your help','thanks for explaining','you were helpful','okay thank you','many thanks','ಧನ್ಯವಾದ','ಧನ್ಯವಾದಗಳು ಸಹಾಯಕ್ಕೆ','ತುಂಬಾ ಉಪಕಾರ','thanks anna','धन्यवाद','बहुत शुक्रिया','आपकी मदद के लिए धन्यवाद','நன்றி','மிக்க நன்றி','ధన్యవాదాలు','చాలా ధన్యవాదాలు','നന്ദി','വളരെ നന്ദി'
],
'complaint': [
'i want to report a problem','i have a complaint','the portal is not working','website keeps showing an error','my application is stuck','i am facing an issue','no one is responding to my request','the service is very slow','i paid but the payment failed','my certificate has incorrect details','complaint register madbeku','ನನ್ನ ಅರ್ಜಿ ಸಮಸ್ಯೆಯಾಗಿದೆ','portal work agtilla','ನಾನು ದೂರು ನೀಡಬೇಕು','मुझे शिकायत दर्ज करनी है','पोर्टल काम नहीं कर रहा','मेरी समस्या का समाधान नहीं हुआ','எனக்கு புகார் பதிவு செய்ய வேண்டும்','வலைத்தளம் வேலை செய்யவில்லை','నాకు ఫిర్యాదు చేయాలి','పోర్టల్ పనిచేయడం లేదు','എനിക്ക് പരാതി നൽകണം','പോർട്ടൽ പ്രവർത്തിക്കുന്നില്ല'
],
'income_certificate': [
'apply for income certificate','how do i get an income certificate','income certificate online application','income certificate renewal','i need an income certificate for college','income certificate for scholarship','where can i download income certificate','income cert beku','income certificate madbeku','income certificate heg apply madodu','income cert ge yenu documents beku','ನನಗೆ ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ ಬೇಕು','ಆದಾಯ ಪ್ರಮಾಣಪತ್ರಕ್ಕೆ ಅರ್ಜಿ ಹೇಗೆ','आय प्रमाण पत्र बनवाना है','income certificate ke liye apply karna hai','आय प्रमाणपत्र चाहिए','வருமான சான்றிதழ் வேண்டும்','வருமான சான்றிதழுக்கு விண்ணப்பிப்பது எப்படி','నాకు ఆదాయ ధృవీకరణ పత్రం కావాలి','വരുമാന സർട്ടിഫിക്കറ്റ് വേണം'
],
'caste_certificate': [
'apply for caste certificate','i need a caste certificate','caste certificate online','how to get caste certificate','caste certificate renewal','caste certificate for admission','download caste certificate','caste cert beku','caste certificate madbeku','jati certificate heg madodu','ಜಾತಿ ಪ್ರಮಾಣಪತ್ರ ಬೇಕು','ಜಾತಿ ಪ್ರಮಾಣಪತ್ರಕ್ಕೆ ಅರ್ಜಿ ಹಾಕುವುದು ಹೇಗೆ','जाति प्रमाणपत्र बनवाना है','जाति प्रमाण पत्र के लिए आवेदन कैसे करें','मुझे caste certificate चाहिए','சாதி சான்றிதழ் வேண்டும்','కుల ధృవీకరణ పత్రం కావాలి','ജാതി സർട്ടിഫിക്കറ്റ് വേണം'
],
'domicile_certificate': [
'apply for domicile certificate','i need a domicile certificate','residence certificate application','how can i get a residence certificate','domicile certificate for college','download residence certificate','residence proof certificate','domicile cert beku','residence certificate madbeku','ನಿವಾಸ ಪ್ರಮಾಣಪತ್ರ ಬೇಕು','ನಿವಾಸ ಪ್ರಮಾಣಪತ್ರಕ್ಕೆ ಹೇಗೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಲಿ','मूल निवास प्रमाणपत्र चाहिए','निवास प्रमाण पत्र कैसे बनवाएं','குடியிருப்பு சான்றிதழ் வேண்டும்','నివాస ధృవీకరణ పత్రం కావాలి','വാസസ്ഥല സർട്ടിഫിക്കറ്റ് വേണം'
],
'document_requirements': [
'what documents are needed for income certificate','list the documents required','which proofs should i submit','what paperwork is required','documents needed for caste certificate','do i need aadhaar and ration card','what are the required attachments','document list please','income cert ge documents yenu','ಯಾವ ದಾಖಲೆಗಳನ್ನು ಸಲ್ಲಿಸಬೇಕು','ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ಯಾವ ದಾಖಲೆ ಬೇಕು','ಪ್ರಮಾಣಪತ್ರಕ್ಕೆ ದಾಖಲೆಗಳ ಪಟ್ಟಿ ಕೊಡಿ','कौन कौन से दस्तावेज चाहिए','आवश्यक कागजात बताइए','என்ன ஆவணங்கள் தேவை','ఏ పత్రాలు అవసరం','എന്തൊക്കെ രേഖകൾ വേണം'
],
'application_status': [
'check my application status','track my certificate application','has my application been approved','my application status please','where is my application now','application pending for many days','status of my seva application','track acknowledgement number','application number se status check karna hai','status check madbeku','ನನ್ನ ಅರ್ಜಿಯ ಸ್ಥಿತಿ ತಿಳಿಸಿ','ನನ್ನ ಅರ್ಜಿ ಇನ್ನೂ pending ಇದೆ','ಅರ್ಜಿ approve ಆಗಿದೆಯಾ','मेरा आवेदन स्टेटस बताइए','मेरा आवेदन अभी लंबित है','आवेदन स्वीकृत हुआ क्या','என் விண்ணப்ப நிலையை பார்க்க வேண்டும்','నా అప్లికేషన్ స్టేటస్ చూడాలి','എന്റെ അപേക്ഷയുടെ നില അറിയണം'
],
'service_search': [
'what services are available','find a government service','show me available certificates','which online services can i use','services offered on this portal','is birth certificate service available','find services for students','government services near my taluk','what can i apply for online','list citizen services','ಯಾವ ಸರ್ಕಾರಿ ಸೇವೆಗಳು ಲಭ್ಯವಿವೆ','ಸರ್ಕಾರಿ ಸೇವೆಗಳ ಪಟ್ಟಿ ಕೊಡಿ','ಈ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಯಾವ ಸೇವೆಗಳಿವೆ','सरकारी सेवाओं की सूची बताओ','यहां कौन कौन सी सेवाएं मिलती हैं','கிடைக்கும் அரசு சேவைகள் என்ன','ఏ ప్రభుత్వ సేవలు అందుబాటులో ఉన్నాయి','ഇവിടെ ലഭ്യമായ സേവനങ്ങൾ ഏതൊക്കെ'
]
}


def norm(text):
    return ' '.join(text.strip().lower().split())

with open(SOURCE_PATH, encoding='utf-8') as f:
    original = json.load(f)

merged = []
seen = set()
for item in original:
    t = norm(item.get('text', ''))
    intent = item.get('intent', '').strip()
    if t and intent:
        key = (t, intent)
        if key not in seen:
            merged.append({'text': t, 'intent': intent})
            seen.add(key)

added = 0
for intent, phrases in EXTRA.items():
    for phrase in phrases:
        t = norm(phrase)
        key = (t, intent)
        if t and key not in seen:
            merged.append({'text': t, 'intent': intent})
            seen.add(key)
            added += 1

os.makedirs(DATA_DIR, exist_ok=True)
with open(OUTPUT_PATH, 'w', encoding='utf-8') as f:
    json.dump(merged, f, ensure_ascii=False, indent=2)

counts = Counter(x['intent'] for x in merged)
print('='*55)
print('SAHAYAK V2 DATASET MERGE')
print('='*55)
print('Starting examples:', len(original))
print('Curated additions:', added)
print('Merged total:', len(merged))
print('Intent count:', len(counts))
print('\nCounts by intent:')
for intent, count in sorted(counts.items()):
    print(f'{intent}: {count}')
print('\nSaved to:', OUTPUT_PATH)
print('Original V3 dataset preserved.')
