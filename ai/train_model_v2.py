import json
import os
import joblib

from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE_DIR, "data", "training_data_v2_merged.json")

MODEL_PATH = os.path.join(BASE_DIR, "sahayak_intent_model_v2.pkl")

# Load dataset
with open(DATA_PATH, "r", encoding="utf-8") as file:
    data = json.load(file)

texts = [item["text"].strip() for item in data]
labels = [item["intent"].strip() for item in data]

# Basic dataset validation
if not texts:
    raise ValueError("Dataset is empty!")

if any(not text for text in texts):
    raise ValueError("Dataset contains empty text entries!")

if len(texts) != len(labels):
    raise ValueError("Text and label count mismatch!")

print("=" * 50)
print("SAHAYAK AI - TRAINING V2")
print("=" * 50)

print(f"Total examples: {len(texts)}")
print(f"Total intents: {len(set(labels))}")

print("\nDataset distribution:")
for intent in sorted(set(labels)):
    print(f"{intent}: {labels.count(intent)}")

# Split dataset into training and testing
can_stratify = all(labels.count(intent) >= 2 for intent in set(labels))
X_train, X_test, y_train, y_test = train_test_split(
    texts,
    labels,
    test_size=0.25,
    random_state=42,
    stratify=labels if can_stratify else None
)

# Create model pipeline
model = Pipeline([
    (
        "tfidf",
        TfidfVectorizer(
            lowercase=True,
            strip_accents="unicode",
            ngram_range=(1, 2),
            sublinear_tf=True
        )
    ),
    (
        "classifier",
        LogisticRegression(
            max_iter=3000,
            class_weight="balanced",
            C=2.0
        )
    )
])

# Train
print("\nTraining model...")
model.fit(X_train, y_train)

# Evaluate
predictions = model.predict(X_test)

accuracy = accuracy_score(y_test, predictions)

print("\n" + "=" * 50)
print("MODEL EVALUATION")
print("=" * 50)

print(f"\nAccuracy: {accuracy * 100:.2f}%")
print(f"Training samples: {len(X_train)}")
print(f"Testing samples: {len(X_test)}")

print("\nClassification Report:")
print(classification_report(
    y_test,
    predictions,
    zero_division=0
))

print("\nConfusion Matrix:")
print(confusion_matrix(
    y_test,
    predictions,
    labels=sorted(set(labels))
))

# Save new model without overwriting v1
joblib.dump(model, MODEL_PATH)

print("\nModel saved successfully!")
print(f"Location: {MODEL_PATH}")
print("=" * 50)

