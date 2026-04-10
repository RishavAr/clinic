#!/usr/bin/env python3
"""
Local parity check without pytest (optional).

Usage:
  export WEIGHTS_PATH=/path/to/oral_cancer_efficientnet_final.pth
  export SAMPLE_IMAGE_PATH=/path/to/sample.jpg
  python scripts/run_parity_local.py

Requires the FastAPI app to be running separately for the HTTP half, OR run only direct path:
  python scripts/run_parity_local.py --direct-only
"""

from __future__ import annotations

import argparse
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--direct-only", action="store_true")
    parser.add_argument("--api-url", default=os.environ.get("INFERENCE_API_URL", "http://127.0.0.1:8000/predict"))
    args = parser.parse_args()

    wp = os.environ.get(
        "WEIGHTS_PATH",
        os.path.join(ROOT, "weights", "oral_cancer_efficientnet_final.pth"),
    )
    sp = os.environ.get(
        "SAMPLE_IMAGE_PATH",
        os.path.join(ROOT, "tests", "fixtures", "sample.jpg"),
    )

    if not os.path.isfile(wp):
        print(f"ERROR: weights not found: {wp}")
        sys.exit(1)
    if not os.path.isfile(sp):
        print(f"ERROR: sample image not found: {sp}")
        sys.exit(1)

    os.environ["WEIGHTS_PATH"] = wp

    import torch
    from predict import load_model_from_checkpoint, predict_image_path

    device = torch.device("cpu")
    model = load_model_from_checkpoint(wp, device)
    direct = predict_image_path(sp, model, device)
    print("Direct (notebook-equivalent):", direct)

    if args.direct_only:
        return

    import httpx

    with open(sp, "rb") as f:
        files = {"image": ("sample.jpg", f, "image/jpeg")}
        data = {"caseId": "parity-script"}
        r = httpx.post(args.api_url, files=files, data=data, timeout=120.0)
    print("HTTP status:", r.status_code)
    if r.status_code != 200:
        print(r.text)
        sys.exit(1)
    api = r.json()
    print("API:", api)

    eps = 1e-5
    if api["prediction"] != direct["prediction"]:
        print("MISMATCH prediction")
        sys.exit(1)
    if abs(api["confidence"] - direct["confidence"]) > eps:
        print("MISMATCH confidence", api["confidence"], direct["confidence"])
        sys.exit(1)
    print("OK: label and score match within tolerance.")


if __name__ == "__main__":
    main()
