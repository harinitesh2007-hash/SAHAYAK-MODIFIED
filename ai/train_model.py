
import json
import os

import joblib
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report

# Paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE_DIR, "data", "training_data.json")
MODEL_PATH = os.path.join(BASE_DIR, "sahayak_intent_model.pkl")

# Load dataset
with open(DATA_PATH, "r", encoding="utf-8") as file:
    data = json.load(file)

texts = [item["text"].strip() for item in data]
labels = [item["intent"].strip() for item in data]

if not texts or any(not t for t in texts):
    raise ValueError("Dataset is empty or contains blank text entries!")

# Split data into training and testing
can_stratify = all(labels.count(intent) >= 2 for intent in set(labels))
X_train, X_test, y_train, y_test = train_test_split(
    texts,
    labels,
    test_size=0.20,
    random_state=42,
    stratify=labels if can_stratify else None
)

# Create ML pipeline
model = Pipeline([
    (
        "tfidf",
        TfidfVectorizer(
            lowercase=True,
            ngram_range=(1, 2),
            strip_accents="unicode"
        )
    ),
    (
        "classifier",
        LogisticRegression(
            max_iter=2000,
            class_weight="balanced"
        )
    )
])

# Train
print("Training SAHAYAK intent model...")
model.fit(X_train, y_train)

# Evaluate
predictions = model.predict(X_test)

print("\n========== MODEL RESULTS ==========")
print("Accuracy:", round(accuracy_score(y_test, predictions) * 100, 2), "%")
print("\nClassification Report:")
print(classification_report(y_test, predictions, zero_division=0))

# Save model
joblib.dump(model, MODEL_PATH)

print("\nModel saved successfully!")
print("Location:", MODEL_PATH)

