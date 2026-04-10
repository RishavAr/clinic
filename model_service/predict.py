"""
Inference logic — extracted from notebook function predict_image(...).

Source: Oral_Cancer_Detection_Complete (1).ipynb — def predict_image(image_path, model, threshold=CANCER_THRESHOLD)

Notebook returns dict with keys: prediction, confidence, risk_level, recommendation, threshold.
This module adds API-oriented fields: rawScore, predictionLabel (for the Next.js contract),
and keeps the same confidence value as the notebook (sigmoid output = cancer probability).
"""

from __future__ import annotations

import os
from typing import TypedDict

import torch
from PIL import Image

from model import OralCancerEfficientNet, build_model
from preprocess import preprocess_bytes, preprocess_pil_rgb

# From notebook hyperparameters cell
CANCER_THRESHOLD = 0.35
MODEL_VERSION = os.environ.get("ORAL_MODEL_VERSION", "efficientnet-b4-oral-notebook-v1")


class PredictResult(TypedDict, total=False):
    prediction: str
    predictionLabel: str
    confidence: float
    rawScore: float
    threshold: float
    modelVersion: str
    recommendation: str
    explanation: str
    risk_level: str


def _risk_and_recommendation(confidence: float) -> tuple[str, str]:
    """Notebook logic for risk_level and recommendation (unchanged)."""
    if confidence >= 0.7:
        return "HIGH", "URGENT: Immediate biopsy and specialist consultation required"
    if confidence >= 0.4:
        return "MEDIUM", "CAUTION: Schedule follow-up examination within 1-2 weeks"
    if confidence >= 0.2:
        return "LOW", "MONITORING: Consider routine follow-up in 3-6 months"
    return "MINIMAL", "Normal: Continue regular dental check-ups"


def predict_from_tensor(
    model: OralCancerEfficientNet,
    image_tensor: torch.Tensor,
    device: torch.device,
    threshold: float = CANCER_THRESHOLD,
) -> PredictResult:
    """
    Run model on a batch tensor already normalized like val_transform.
    image_tensor shape: [1, 3, 224, 224]
    """
    model.eval()
    x = image_tensor.to(device)
    with torch.no_grad():
        output = model(x)
        confidence = float(output.item())

    prediction = "CANCER" if confidence >= threshold else "NON-CANCER"
    risk_level, recommendation = _risk_and_recommendation(confidence)

    if prediction == "CANCER":
        prediction_label = "refer"
    else:
        prediction_label = "normal"

    return {
        "prediction": prediction,
        "predictionLabel": prediction_label,
        "confidence": confidence,
        "rawScore": confidence,
        "threshold": threshold,
        "modelVersion": MODEL_VERSION,
        "recommendation": recommendation,
        "explanation": recommendation,
        "risk_level": risk_level,
    }


def predict_image_path(
    image_path: str,
    model: OralCancerEfficientNet,
    device: torch.device,
    threshold: float = CANCER_THRESHOLD,
) -> PredictResult:
    """Notebook-equivalent: Image.open(path).convert('RGB') + val_transform."""
    image = Image.open(image_path).convert("RGB")
    tensor = preprocess_pil_rgb(image)
    return predict_from_tensor(model, tensor, device, threshold)


def predict_image_bytes(
    data: bytes,
    model: OralCancerEfficientNet,
    device: torch.device,
    threshold: float = CANCER_THRESHOLD,
) -> PredictResult:
    """Same as path-based prediction but for uploaded bytes."""
    tensor = preprocess_bytes(data)
    return predict_from_tensor(model, tensor, device, threshold)


def load_model_from_checkpoint(
    weights_path: str,
    device: torch.device,
) -> OralCancerEfficientNet:
    """
    Load oral_cancer_efficientnet_final.pth.

    Notebook save format (cell "Save complete model"):
      torch.save({
          'model_state_dict': model.state_dict(),
          'threshold': CANCER_THRESHOLD,
          'sensitivity': best_sensitivity,
          'img_size': IMG_SIZE,
      }, 'oral_cancer_efficientnet_final.pth')
    """
    if not os.path.isfile(weights_path):
        raise FileNotFoundError(f"Weights not found: {weights_path}")

    ckpt = torch.load(weights_path, map_location=device, weights_only=False)
    model = build_model()

    state = ckpt["model_state_dict"] if isinstance(ckpt, dict) and "model_state_dict" in ckpt else ckpt

    if isinstance(state, dict) and any(k.startswith("module.") for k in state):
        state = {k.replace("module.", "", 1): v for k, v in state.items()}

    if not isinstance(state, dict):
        raise ValueError("Checkpoint must be a state_dict or dict with 'model_state_dict'")

    model.load_state_dict(state, strict=True)
    model.to(device)
    return model


def threshold_from_checkpoint(weights_path: str, device: torch.device) -> float:
    ckpt = torch.load(weights_path, map_location=device, weights_only=False)
    if isinstance(ckpt, dict) and "threshold" in ckpt:
        return float(ckpt["threshold"])
    return CANCER_THRESHOLD
