"""Train the upgraded SAHAYAK multilingual voice field classifier.

Uses:
- Word n-grams with Unicode-safe token pattern `(?u)\\S+` (preserves Indic
  combining marks/matras, single digits, currency symbols, and initials).
- Character-within-word n-grams (2-5) for morphology & script ranges.
- Raw character n-grams (1-4) for separators, digits, and symbols.
- Balanced LogisticRegression for well-calibrated probabilities.
"""

import json
import os
import pickle
from collections import Counter

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report
from sklearn.model_selection import train_test_split
from sklearn.pipeline import FeatureUnion, Pipeline

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MULTILINGUAL_PATH = os.path.join(BASE_DIR, "data", "sahayak_multilingual_names_numbers.json")
FALLBACK_PATH = os.path.join(BASE_DIR, "data", "sahayak_voice_field_dataset_final.json")
MODEL_DIR = os.path.join(BASE_DIR, "models")
MODEL_PATH = os.path.join(MODEL_DIR, "sahayak_voice_field_classifier.pkl")

RANDOM_STATE = 42


def load_dataset():
    data_path = MULTILINGUAL_PATH if os.path.exists(MULTILINGUAL_PATH) else FALLBACK_PATH
    with open(data_path, "r", encoding="utf-8") as file:
        data = json.load(file)

    texts = []
    labels = []

    for sample in data:
        text = str(sample.get("text", "")).strip()
        field = str(sample.get("field", "")).strip()
        if text and field:
            texts.append(text)
            labels.append(field)

    return texts, labels, data_path


def build_model():
    features = FeatureUnion([
        (
            "word_features",
            TfidfVectorizer(
                analyzer="word",
                token_pattern=r"(?u)\S+",
                ngram_range=(1, 3),
                lowercase=True,
                sublinear_tf=True,
                min_df=1,
            ),
        ),
        (
            "char_wb_features",
            TfidfVectorizer(
                analyzer="char_wb",
                ngram_range=(2, 5),
                lowercase=True,
                sublinear_tf=True,
                min_df=2,
            ),
        ),
        (
            "char_features",
            TfidfVectorizer(
                analyzer="char",
                ngram_range=(1, 4),
                lowercase=True,
                sublinear_tf=True,
                min_df=2,
            ),
        ),
    ])

    return Pipeline([
        ("features", features),
        (
            "classifier",
            LogisticRegression(
                max_iter=2000,
                C=4.0,
                class_weight="balanced",
                random_state=RANDOM_STATE,
            ),
        ),
    ])


def main():
    print("=" * 60)
    print("SAHAYAK MULTILINGUAL VOICE FIELD MODEL TRAINING")
    print("=" * 60)

    texts, labels, data_path = load_dataset()
    print(f"\nDataset: {os.path.basename(data_path)}")
    print(f"Total samples: {len(texts)}")
    print(f"Total fields: {len(set(labels))}")

    label_counts = Counter(labels)
    can_stratify = all(count >= 2 for count in label_counts.values())
    X_train, X_test, y_train, y_test = train_test_split(
        texts,
        labels,
        test_size=0.20,
        random_state=RANDOM_STATE,
        stratify=labels if can_stratify else None,
    )

    print(f"Training samples: {len(X_train)}")
    print(f"Testing samples: {len(X_test)}")

    model = build_model()
    print("\nTraining model...")
    model.fit(X_train, y_train)

    predictions = model.predict(X_test)
    accuracy = accuracy_score(y_test, predictions)

    print("\n" + "=" * 60)
    print("MODEL EVALUATION (held-out 20% test split)")
    print("=" * 60)
    print(f"\nAccuracy: {accuracy:.4f} ({accuracy * 100:.2f}%)")
    print("\nDetailed Classification Report:")
    print(classification_report(y_test, predictions, zero_division=0))

    os.makedirs(MODEL_DIR, exist_ok=True)
    with open(MODEL_PATH, "wb") as file:
        pickle.dump(model, file)

    size_mb = os.path.getsize(MODEL_PATH) / (1024 * 1024)
    print(f"Model saved: {MODEL_PATH} ({size_mb:.2f} MB)")


if __name__ == "__main__":
    main()
