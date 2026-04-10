"""
Regression: direct predict_image_path(...) must match POST /predict on the same file
(label + nearly identical score).
"""

from __future__ import annotations

import os

import pytest
import torch
from fastapi.testclient import TestClient

# App imports model on startup; tests run from model_service/ with pythonpath=.
WEIGHTS = os.environ.get(
    "WEIGHTS_PATH",
    os.path.join(os.path.dirname(__file__), "..", "weights", "oral_cancer_efficientnet_final.pth"),
)
SAMPLE = os.environ.get(
    "SAMPLE_IMAGE_PATH",
    os.path.join(os.path.dirname(__file__), "fixtures", "sample.jpg"),
)


@pytest.fixture(scope="module")
def weights_available() -> bool:
    return os.path.isfile(WEIGHTS)


@pytest.fixture(scope="module")
def sample_available() -> bool:
    return os.path.isfile(SAMPLE)


@pytest.mark.skipif(not os.path.isfile(WEIGHTS), reason=f"Missing weights: {WEIGHTS}")
@pytest.mark.skipif(not os.path.isfile(SAMPLE), reason=f"Missing sample image: {SAMPLE}")
def test_direct_matches_http(weights_available, sample_available):
    """Notebook-equivalent path inference == FastAPI /predict body fields."""
    os.environ["WEIGHTS_PATH"] = WEIGHTS
    from predict import load_model_from_checkpoint, predict_image_path

    device = torch.device("cpu")
    model = load_model_from_checkpoint(WEIGHTS, device)
    direct = predict_image_path(SAMPLE, model, device)

    import importlib

    import app as app_mod

    importlib.reload(app_mod)

    with TestClient(app_mod.app, raise_server_exceptions=True) as client:
        with open(SAMPLE, "rb") as f:
            r = client.post(
                "/predict",
                files={"image": ("sample.jpg", f, "image/jpeg")},
                data={"caseId": "test-case"},
            )
    assert r.status_code == 200, r.text
    api = r.json()

    assert api["prediction"] == direct["prediction"]
    assert api["predictionLabel"] == direct["predictionLabel"]
    assert abs(api["confidence"] - direct["confidence"]) < 1e-5
    assert abs(api["rawScore"] - direct["rawScore"]) < 1e-5
    assert api["threshold"] == direct["threshold"]
    assert api["recommendation"] == direct["recommendation"]
    assert api["risk_level"] == direct["risk_level"]


@pytest.mark.skipif(not os.path.isfile(WEIGHTS), reason="Missing weights")
@pytest.mark.skipif(not os.path.isfile(SAMPLE), reason="Missing sample")
def test_confidence_in_unit_interval(weights_available, sample_available):
    from predict import load_model_from_checkpoint, predict_image_path

    device = torch.device("cpu")
    model = load_model_from_checkpoint(WEIGHTS, device)
    out = predict_image_path(SAMPLE, model, device)
    assert 0.0 <= out["confidence"] <= 1.0
