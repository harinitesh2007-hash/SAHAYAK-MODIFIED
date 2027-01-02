from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
import pickle
import os

from multilingual_normalizer import enrich_prediction, detect_script_language

app = FastAPI(title="SAHAYAK Multilingual Voice Field Classifier")

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "models", "sahayak_voice_field_classifier.pkl")

model = None


def load_model():
    global model
    if model is not None:
        return model
    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError(
            f"Voice field classifier model not found at {MODEL_PATH}. "
            "Run train_voice_extraction.py first."
        )
    with open(MODEL_PATH, "rb") as file:
        model = pickle.load(file)
    return model


class VoiceRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=1000)


@app.get("/")
def home():
    return {
        "status": "SAHAYAK AI Model is running",
        "model_exists": os.path.exists(MODEL_PATH),
        "model_loaded": model is not None,
        "languages": ["en", "hi", "ml", "ta", "te", "kn"],
    }


@app.get("/health")
def health():
    return {
        "status": "ok",
        "model_exists": os.path.exists(MODEL_PATH),
        "model_loaded": model is not None,
    }


@app.post("/predict-field")
def predict_field(request: VoiceRequest):
    text = request.text.strip()

    if not text:
        raise HTTPException(status_code=400, detail="Text is required")

    try:
        classifier = load_model()
        prediction = classifier.predict([text])[0]
        confidence = None
        if hasattr(classifier, "predict_proba"):
            probabilities = classifier.predict_proba([text])[0]
            confidence = float(max(probabilities))
        return enrich_prediction(text, str(prediction), confidence)
    except FileNotFoundError as exc:
        # Still handle bare numbers/dates accurately even if model file is missing
        result = enrich_prediction(text, "unknown", None)
        if result["source"] == "rule+normalized":
            return result
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@app.post("/normalize")
def normalize_input(request: VoiceRequest):
    text = request.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Text is required")
    return {
        "input": text,
        "language_hint": detect_script_language(text),
        **enrich_prediction(text, "full_name", None),
    }


if __name__ == "__main__":
    import uvicorn

    port = int(os.environ.get("PORT", "8001"))
    uvicorn.run(app, host="127.0.0.1", port=port)
