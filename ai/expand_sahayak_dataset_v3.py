import json
import os
import random

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")
V2_PATH = os.path.join(DATA_DIR, "training_data.json")
V3_PATH = os.path.join(DATA_DIR, "training_data_v3.json")

random.seed(42)

# Seed phrases are intentionally varied in wording, register, and Indian context.
SEEDS = {
    "greeting": [
        "Hello", "Hi there", "Hey", "Good morning", "Good afternoon",
        "Good evening", "Namaskara", "Namaste", "Vanakkam", "Namaskaram",
        "Salaam", "Kem cho", "Sat sri akal", "Are you there", "Hi SAHAYAK",
        "Hello anna", "Hey bro", "Namaste ji", "Hii", "Yo"
    ],
    "introduce": [
        "Who are you", "What is SAHAYAK", "Tell me about yourself",
        "What can I call you", "Are you a government assistant",
        "What do you do", "Who am I chatting with", "Introduce yourself",
        "What is your purpose", "Are you an AI", "How do you work",
        "SAHAYAK yaaru", "Nivu yaaru", "Aap kaun ho",
        "Neenga yaar", "Meeru evaru", "Who is this assistant"
    ],
    "help": [
        "I need help", "Can you help me", "Help me please", "I am confused",
        "Guide me", "I don't know what to do", "Can you assist me",
        "Please explain the process", "Help madi", "Help me anna",
        "Mujhe help chahiye", "Konjam help pannunga", "Naaku help kavali",
        "Enikku help venam", "How do I get started", "Can you guide me step by step"
    ],
    "thanks": [
        "Thank you", "Thanks", "Thank you so much", "Thanks a lot",
        "Many thanks", "I appreciate it", "That helped me", "Great thanks",
        "Dhanyavadagalu", "Nandri", "Shukriya", "Bahut dhanyavaad",
        "Chala thanks", "Valare nanni", "Thanks anna", "Thank you ji",
        "Super, thanks", "Okay thanks"
    ],
    "complaint": [
        "The portal is not working", "Website is down", "I have a complaint",
        "The service is very slow", "My application is stuck", "I am facing an issue",
        "The website keeps crashing", "Payment failed", "OTP is not coming",
        "I cannot upload my documents", "Server error is showing",
        "Portal open agtilla", "Site work nahi kar raha", "Website sari illa",
        "Application submit agalla", "Page keeps loading", "This service is frustrating"
    ],
    "income_certificate": [
        "I need an income certificate", "How do I apply for income certificate",
        "Income certificate apply madbeku", "Income certificate banana hai",
        "I want to get an income certificate", "Income certificate process please",
        "Where can I get income certificate", "Need to renew income certificate",
        "Can I apply for income certificate online", "Income certificate seva",
        "Please help me get an income certificate", "My family income certificate is needed",
        "Income certificate for scholarship", "Income certificate for college",
        "How to obtain income proof certificate", "Income certificate application"
    ],
    "caste_certificate": [
        "I need a caste certificate", "How to apply for caste certificate",
        "Caste certificate apply madbeku", "Caste certificate banana hai",
        "I want my caste certificate", "Caste certificate process",
        "Where do I apply for caste certificate", "Can I get caste certificate online",
        "Need caste certificate for college", "Caste certificate seva",
        "Please help with caste certificate", "My caste certificate is required",
        "How to obtain community certificate", "Caste certificate application",
        "I want to request a community certificate"
    ],
    "domicile_certificate": [
        "I need a domicile certificate", "How to apply for domicile certificate",
        "Residence certificate apply madbeku", "Domicile certificate banana hai",
        "I need a residence proof certificate", "Domicile certificate process",
        "Where can I get domicile certificate", "Can I apply online for residence certificate",
        "Need local resident certificate", "Domicile certificate seva",
        "Please help me get residence certificate", "My domicile certificate is required",
        "How to obtain a residential certificate", "Domicile application",
        "I want to prove that I am a resident of this state"
    ],
    "document_requirements": [
        "What documents are required", "Which documents do I need",
        "Tell me the required documents", "Documents list please",
        "What papers should I submit", "Document checklist",
        "What proof is needed for this application", "Do I need Aadhaar",
        "Which certificates should I upload", "Documents yenu beku",
        "Kaunse documents chahiye", "En documents venum",
        "What are the supporting documents", "Please list the paperwork",
        "What should I keep ready before applying"
    ],
    "application_status": [
        "Check my application status", "What is my application status",
        "My application is pending", "Track my application",
        "Has my application been approved", "Application status check madi",
        "Mera application status batao", "Status of my certificate",
        "Where is my application now", "My request status please",
        "Can I track my submitted form", "Application update",
        "I submitted the form last week", "How long will approval take",
        "Has the certificate been issued"
    ],
    "service_search": [
        "What government services are available", "Find a government service",
        "Show me available services", "Which services can I apply for",
        "Government schemes and services", "Find services for citizens",
        "What can I do on this portal", "List the online services",
        "Services near my taluk", "Sevaigal enna irukku",
        "Kaun kaun si services available hain", "Government service search",
        "Help me find the correct service", "What certificates can I request",
        "Where can I access citizen services"
    ]
}

# Conversational variations. Keep wrappers intent-neutral and natural.
PREFIXES = [
    "", "Please, ", "Hey, ", "Hi, ", "Can you tell me: ",
    "I want to know, ", "Could you help me with this: ",
    "Anna, ", "Bro, ", "Ji, ", "Actually, ", "Excuse me, ",
    "I have a question: ", "Please guide me: ", "Quick question: ",
    "I'm looking for help with: ", "Can you explain: "
]
SUFFIXES = [
    "", " please", "?", " please help", " bro", " anna",
    " ji", " for me", " online", " now", " asap", " step by step",
    " in Karnataka", " on the portal", " today"
]

# Use a smaller set of natural wrappers for greetings/thanks to avoid awkward combinations.
SAFE_PREFIXES = ["", "Hi, ", "Hello, ", "Namaste, ", "Hey, ", "SAHAYAK, "]
SAFE_SUFFIXES = ["", "!", " please", " ji", " anna"]

def make_examples(intent, target=150):
    seeds = SEEDS[intent]
    out = []
    seen = set()
    for seed in seeds:
        s = seed.strip()
        if s and s.lower() not in seen:
            seen.add(s.lower())
            out.append({"text": s, "intent": intent})
    prefixes = SAFE_PREFIXES if intent in {"greeting", "thanks"} else PREFIXES
    suffixes = SAFE_SUFFIXES if intent in {"greeting", "thanks"} else SUFFIXES

    # Generate controlled combinations and remove duplicates.
    combos = [(p, s) for p in prefixes for s in suffixes]
    random.shuffle(combos)
    for seed in seeds:
        for prefix, suffix in combos:
            text = (prefix + seed.strip() + suffix).strip()
            text = " ".join(text.split())
            key = text.lower()
            if key not in seen and len(out) < target:
                seen.add(key)
                out.append({"text": text, "intent": intent})
        if len(out) >= target:
            break

    # If necessary, use punctuation/word-order variations to reach the requested count.
    punctuation = ["", ".", "!", "?", " ...", " pls", " asap"]
    for seed in seeds:
        for mark in punctuation:
            text = (seed.strip() + mark).strip()
            key = text.lower()
            if key not in seen and len(out) < target:
                seen.add(key)
                out.append({"text": text, "intent": intent})
        if len(out) >= target:
            break

    return out[:target]

def main():
    if not os.path.exists(V2_PATH):
        raise FileNotFoundError(f"Can't find existing dataset: {V2_PATH}")

    with open(V2_PATH, "r", encoding="utf-8") as f:
        old_data = json.load(f)

    # Keep all existing V2 data. Add a separate, generated expansion set.
    expanded = []
    for intent in SEEDS:
        expanded.extend(make_examples(intent, target=150))

    # Keep original examples and append only unseen text+intent pairs.
    seen = {(item["text"].strip().lower(), item["intent"]) for item in old_data}
    merged = list(old_data)
    for item in expanded:
        key = (item["text"].strip().lower(), item["intent"])
        if key not in seen:
            merged.append(item)
            seen.add(key)

    with open(V3_PATH, "w", encoding="utf-8") as f:
        json.dump(merged, f, ensure_ascii=False, indent=2)

    counts = {}
    for item in merged:
        counts[item["intent"]] = counts.get(item["intent"], 0) + 1

    print("=" * 50)
    print("SAHAYAK DATASET EXPANSION")
    print("=" * 50)
    print(f"Original V2 examples: {len(old_data)}")
    print(f"Generated examples: {len(expanded)}")
    print(f"V3 total examples: {len(merged)}")
    print(f"Intent count: {len(counts)}")
    print("\nCounts by intent:")
    for intent, count in sorted(counts.items()):
        print(f"{intent}: {count}")
    print(f"\nSaved to: {V3_PATH}")
    print("\nNote: Generated examples are augmentation candidates; inspect for awkward combinations before training.")

if __name__ == "__main__":
    main()
