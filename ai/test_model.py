import joblib
import os
import sys

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DEFAULT_V2 = os.path.join(BASE_DIR, "sahayak_intent_model_v2.pkl")
DEFAULT_V1 = os.path.join(BASE_DIR, "sahayak_intent_model.pkl")

if "--v1" in sys.argv:
    MODEL_PATH = DEFAULT_V1
elif os.path.exists(DEFAULT_V2):
    MODEL_PATH = DEFAULT_V2
else:
    MODEL_PATH = DEFAULT_V1

if not os.path.exists(MODEL_PATH):
    raise FileNotFoundError(
        f"Intent model not found at {MODEL_PATH}. Run train_model_v2.py or train_model.py first."
    )

model = joblib.load(MODEL_PATH)

print(f"SAHAYAK AI - Intent Testing ({os.path.basename(MODEL_PATH)})")
print("-" * 40)

while True:
    try:
        text = input("\nEnter a query (or 'exit'): ").strip()
    except (EOFError, KeyboardInterrupt):
        print("\nExiting.")
        break

    if not text:
        continue

    if text.lower() == "exit":
        break

    prediction = model.predict([text])[0]
    probabilities = model.predict_proba([text])[0]
    confidence = max(probabilities) * 100

    print("Predicted Intent:", prediction)
    print(f"Confidence: {confidence:.2f}%")

