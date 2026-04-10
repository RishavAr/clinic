"""
FastAPI inference server — HTTP counterpart to notebook predict_image(...).

POST /predict
  multipart/form-data: field "image" (png, jpg, jpeg), optional "caseId" (ignored for inference).

Returns JSON aligned with OralScreen external inference mapping:
  predictionLabel, confidence, rawScore, threshold, modelVersion, recommendation, explanation,
  plus notebook fields: prediction, risk_level
"""

from __future__ import annotations

import os
from contextlib import asynccontextmanager

import torch
from fastapi import FastAPI, File, Form, HTTPException, UploadFile

from predict import (
    CANCER_THRESHOLD,
    load_model_from_checkpoint,
    predict_image_bytes,
    threshold_from_checkpoint,
)

def _weights_path() -> str:
    return os.environ.get(
        "WEIGHTS_PATH",
        os.path.join(os.path.dirname(__file__), "weights", "oral_cancer_efficientnet_final.pth"),
    )


ALLOWED_TYPES = {"image/png", "image/jpeg", "image/jpg"}

_model = None
_device: torch.device | None = None
_threshold: float = CANCER_THRESHOLD


@asynccontextmanager
async def lifespan(app: FastAPI):
    global _model, _device, _threshold
    _device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    wp = _weights_path()
    if not os.path.isfile(wp):
        raise RuntimeError(
            f"Weights file missing: {wp}\n"
            "Copy oral_cancer_efficientnet_final.pth into model_service/weights/ "
            "or set WEIGHTS_PATH."
        )
    _model = load_model_from_checkpoint(wp, _device)
    try:
        _threshold = threshold_from_checkpoint(wp, _device)
    except Exception:
        _threshold = CANCER_THRESHOLD
    yield
    _model = None


app = FastAPI(title="Oral Cancer EfficientNet Inference", lifespan=lifespan)


@app.get("/health")
def health():
    return {"ok": True, "service": "oral-cancer-efficientnet", "device": str(_device)}


@app.post("/predict")
async def predict(
    image: UploadFile = File(...),
    caseId: str | None = Form(default=None),
):
    _ = caseId
    if not image.content_type or image.content_type.split(";")[0].strip().lower() not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Only image/png and image/jpeg are supported",
        )

    raw = await image.read()
    if not raw:
        raise HTTPException(status_code=400, detail="Empty file")

    try:
        out = predict_image_bytes(raw, _model, _device, _threshold)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Inference failed: {e!s}") from e

    return out
